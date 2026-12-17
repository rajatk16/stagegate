import { Injectable, Logger } from '@nestjs/common';

import { AppConfigService } from '../../config';
import { FirebaseService } from '../../firebase';
import { SessionRevocationRepository } from '../repositories';

@Injectable()
export class SessionRevocationService {
  private readonly logger = new Logger(SessionRevocationService.name);

  constructor(
    private readonly firebaseService: FirebaseService,
    private readonly repository: SessionRevocationRepository,
    private readonly config: AppConfigService,
  ) {}

  process = async (jobId: string): Promise<void> => {
    const claim = await this.repository.claim(jobId);

    if (!claim) {
      return;
    }

    try {
      await this.revokeAt(claim.job.firebaseUid, claim.job.revokeBefore);
    } catch (error) {
      const failure = this.classifyError(error);

      await this.repository.fail(claim, failure.code, failure.retryable);

      this.logger.warn({
        event: 'account_session_revocation_failed',
        jobId,
        attempt: claim.job.attempts,
        failureCode: failure.code,
        retryable: failure.retryable,
      });

      return;
    }

    const completed = await this.repository.complete(claim);

    if (!completed) {
      this.logger.warn({
        event: 'account_session_revocation_lease_lost',
        jobId,
      });

      return;
    }

    this.logger.log({
      event: 'account_session_revocation_completed',
      jobId,
      attempt: claim.job.attempts,
    });
  };

  private async revokeAt(uid: string, cutoff: number | undefined): Promise<void> {
    if (typeof cutoff !== 'number' || !Number.isSafeInteger(cutoff) || cutoff < 1) {
      throw Object.assign(new Error('Invalid session revocation cutoff.'), {
        code: 'auth/invalid-argument',
      });
    }

    const emulator = this.config.get('FIREBASE_MODE') === 'emulator';
    const projectId = this.config.get('FIREBASE_PROJECT_ID');
    const host = this.config.getOptional('FIREBASE_AUTH_EMULATOR_HOST') ?? '';
    const credential = this.firebaseService.app.options.credential;

    if ((emulator && !host) || (!emulator && !credential)) {
      throw Object.assign(new Error('Firebase authentication configuration is incomplete.'), {
        code: 'auth/invalid-credential',
      });
    }

    const origin = emulator
      ? `http://${host}/identitytoolkit.googleapis.com`
      : 'https://identitytoolkit.googleapis.com';
    const token = emulator ? 'owner' : (await credential?.getAccessToken())?.access_token;

    if (!token) {
      throw Object.assign(new Error('Firebase authentication credentials are unavailable.'), {
        code: 'auth/invalid-credential',
      });
    }

    // Unlike revokeRefreshTokens(), this documented API accepts an immutable cutoff.
    // A retry finishing after recovery must not advance the revocation timestamp.
    // https://cloud.google.com/identity-platform/docs/reference/rest/v1/projects.accounts/update
    const response = await fetch(`${origin}/v1/projects/${projectId}/accounts:update`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ localId: uid, validSince: cutoff.toString() }),
      signal: AbortSignal.timeout(15_000),
    });

    if (response.ok) {
      await response.body?.cancel();
      return;
    }

    const body: unknown = await response.json().catch(() => null);
    const message =
      typeof body === 'object' &&
      body !== null &&
      'error' in body &&
      typeof body.error === 'object' &&
      body.error !== null &&
      'message' in body.error
        ? String(body.error.message)
        : '';
    const code = message.startsWith('USER_NOT_FOUND')
      ? 'auth/user-not-found'
      : response.status === 401 || response.status === 403
        ? 'auth/insufficient-permission'
        : response.status === 429
          ? 'auth/too-many-requests'
          : 'auth/internal-error';

    throw Object.assign(new Error('Firebase session revocation failed.'), { code });
  }

  private classifyError = (
    error: unknown,
  ): {
    code: string;
    retryable: boolean;
  } => {
    const code =
      typeof error === 'object' && error !== null && 'code' in error ? String(error.code) : '';

    switch (code) {
      case 'auth/user-not-found':
        return {
          code: 'FIREBASE_USER_NOT_FOUND',
          retryable: false,
        };

      case 'auth/insufficient-permission':
      case 'auth/invalid-credential':
      case 'auth/invalid-argument':
        return {
          code: 'FIREBASE_CONFIGURATION_ERROR',
          retryable: false,
        };

      case 'auth/too-many-requests':
        return {
          code: 'FIREBASE_RATE_LIMITED',
          retryable: true,
        };

      default:
        return {
          code: 'FIREBASE_REVOCATION_UNAVAILABLE',
          retryable: true,
        };
    }
  };
}
