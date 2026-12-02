import { Injectable, Logger } from '@nestjs/common';

import { IdentityActivationResponse } from '@stagegate/contracts';

import { VerifiedFirebaseIdentity } from '../../auth';
import { UsersService } from '../../users';
import {
  assertAccountCanActivate,
  resolveInitialDisplayName,
} from '../domain/identityActivation.policy';

import { mapIdentityPersistenceError } from './identityPersistenceError.mapper';

@Injectable()
export class IdentityActivationService {
  private readonly logger = new Logger(IdentityActivationService.name);

  constructor(private readonly usersService: UsersService) {}

  async activate(identity: VerifiedFirebaseIdentity): Promise<IdentityActivationResponse> {
    let result: Awaited<ReturnType<UsersService['provisionFromVerifiedIdentity']>>;

    try {
      result = await this.usersService.provisionFromVerifiedIdentity({
        firebaseUid: identity.uid,
        email: identity.email,
        displayName: resolveInitialDisplayName(identity.displayName),
        avatarUrl: identity.avatarUrl,
      });
    } catch (error) {
      const mappedError = mapIdentityPersistenceError(error);

      this.logger.error({
        event: 'identity.persistence.failed',
        code: mappedError.code,
      });

      throw mappedError;
    }

    const { user, created } = result;

    assertAccountCanActivate(user.status);

    const response: IdentityActivationResponse = {
      user: {
        userId: user.id.toString(),
        email: user.email.toString(),
        displayName: user.displayName,
        avatarUrl: user.avatarUrl,
        status: user.status,
      },
      created,
    };

    this.logger.log({
      event: created ? 'identity.activated' : 'identity.resolved',
      userId: response.user.userId,
      signInProvider: identity.signInProvider,
      created,
    });

    return response;
  }
}
