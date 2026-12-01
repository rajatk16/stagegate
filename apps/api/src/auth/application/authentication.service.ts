import { Inject, Injectable } from '@nestjs/common';

import { AUTHENTICATION_PROVIDER } from '../auth.tokens';
import { type AuthenticationProvider } from '../domain/models/authenticationProvider';
import { VerifiedFirebaseIdentity } from '../domain/models/verifiedFirebaseIdentity';
import { assertIdTokenFormat } from '../domain/policies/authentication.policy';

@Injectable()
export class AuthenticationService {
  constructor(@Inject(AUTHENTICATION_PROVIDER) private readonly provider: AuthenticationProvider) {}

  async verifyIdToken(idToken: string): Promise<VerifiedFirebaseIdentity> {
    assertIdTokenFormat(idToken);

    return this.provider.verifyIdToken(idToken);
  }
}
