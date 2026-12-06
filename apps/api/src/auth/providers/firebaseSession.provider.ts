import { Injectable } from '@nestjs/common';

import { SessionErrorCode } from '@stagegate/contracts';

import { FirebaseService } from '../../firebase';
import { SessionError } from '../errors';

import { SessionRevocationProvider } from './sessionRevocation.provider';

const getFirebaseErrorCode = (error: unknown): string | undefined => {
  if (typeof error !== 'object' || error === null || !('code' in error)) {
    return undefined;
  }

  return typeof error.code === 'string' ? error.code : undefined;
};

@Injectable()
export class FirebaseSessionProvider implements SessionRevocationProvider {
  constructor(private readonly firebaseService: FirebaseService) {}

  async revokeAll(firebaseUid: string): Promise<void> {
    if (
      typeof firebaseUid !== 'string' ||
      firebaseUid.length === 0 ||
      firebaseUid.length > 128 ||
      firebaseUid.trim() !== firebaseUid
    ) {
      throw new SessionError(SessionErrorCode.SESSION_REVOCATION_FAILED);
    }

    try {
      await this.firebaseService.auth.revokeRefreshTokens(firebaseUid);
    } catch (error) {
      switch (getFirebaseErrorCode(error)) {
        case 'auth/internal-error':
        case 'auth/network-request-failed':
        case 'auth/too-many-requests':
        case 'app/network-error':
        case 'app/network-timeout':
          throw new SessionError(SessionErrorCode.SESSION_REVOCATION_UNAVAILABLE, { cause: error });
        case undefined:
        default:
          throw new SessionError(SessionErrorCode.SESSION_REVOCATION_FAILED, { cause: error });
      }
    }
  }
}
