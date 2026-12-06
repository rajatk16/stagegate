import { Inject, Injectable, Logger } from '@nestjs/common';

import { SESSION_REVOCATION_PROVIDER } from '../constants';
import { assertRecentAuthentication } from '../policies';
import { VerifiedFirebaseIdentity } from '../types';

import type { SessionRevocationProvider } from '../providers';
import type { RevokeSessionsResponse } from '@stagegate/contracts';

@Injectable()
export class SessionService {
  private readonly logger = new Logger(SessionService.name);

  constructor(
    @Inject(SESSION_REVOCATION_PROVIDER)
    private readonly revocationProvider: SessionRevocationProvider,
  ) {}

  async revokeAll(identity: VerifiedFirebaseIdentity): Promise<RevokeSessionsResponse> {
    assertRecentAuthentication(identity.authenticatedAt);

    await this.revocationProvider.revokeAll(identity.uid);

    this.logger.log({
      event: 'auth.sessions.revoked',
      scope: 'ALL',
    });

    return Object.freeze({
      revoked: true,
      scope: 'ALL',
    });
  }
}
