import { Inject, Injectable } from '@nestjs/common';

import { AUTHENTICATION_PROVIDER } from '../constants';
import { assertIdTokenFormat } from '../policies';
import { type AuthenticationProvider } from '../providers';
import { VerifiedFirebaseIdentity } from '../types';

@Injectable()
export class AuthenticationService {
  constructor(@Inject(AUTHENTICATION_PROVIDER) private readonly provider: AuthenticationProvider) {}

  async verifyIdToken(idToken: string): Promise<VerifiedFirebaseIdentity> {
    assertIdTokenFormat(idToken);

    return this.provider.verifyIdToken(idToken);
  }
}
