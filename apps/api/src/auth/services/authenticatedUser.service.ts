import { HttpException, HttpStatus, Injectable } from '@nestjs/common';

import {
  AccountErrorCode,
  AuthenticatedUser,
  IdentityErrorCode,
  SessionErrorCode,
  UserStatus,
} from '@stagegate/contracts';

import { UserDomainError, UserErrorCode, UsersService } from '../../users';
import { SessionError } from '../errors';
import { assertSessionValidity } from '../policies';
import { VerifiedFirebaseIdentity } from '../types';

const accountDeletedException = (): HttpException =>
  new HttpException(
    {
      code: AccountErrorCode.ACCOUNT_DELETED,
      message: 'This account is no longer available.',
    },
    HttpStatus.FORBIDDEN,
  );

@Injectable()
export class AuthenticatedUserService {
  constructor(private readonly usersService: UsersService) {}

  async resolve(identity: VerifiedFirebaseIdentity): Promise<AuthenticatedUser> {
    let user: Awaited<ReturnType<UsersService['findByFirebaseUid']>>;

    try {
      user = await this.usersService.findByFirebaseUid(identity.uid);
    } catch (error) {
      throw this.mapResolutionError(error);
    }

    if (!user) {
      throw new SessionError(SessionErrorCode.IDENTITY_NOT_ACTIVATED);
    }

    switch (user.status) {
      case UserStatus.ACTIVE:
        break;
      case UserStatus.SUSPENDED:
        throw new SessionError(IdentityErrorCode.ACCOUNT_SUSPENDED);
      case UserStatus.DELETION_PENDING:
        throw new HttpException(
          {
            code: AccountErrorCode.ACCOUNT_DELETION_PENDING,
            message: 'Your account is being permanently deleted.',
          },
          HttpStatus.FORBIDDEN,
        );
      case UserStatus.DELETED:
        throw accountDeletedException();
      case UserStatus.DEACTIVATED:
        throw new SessionError(IdentityErrorCode.ACCOUNT_INACTIVE);
    }

    if (user.email.toString() !== identity.email) {
      throw new HttpException(
        {
          code: AccountErrorCode.EMAIL_CHANGE_RECONCILIATION_REQUIRED,
          message: 'Your account email needs to be synchronized.',
        },
        HttpStatus.CONFLICT,
      );
    }

    assertSessionValidity(identity.authenticatedAt, user.sessionValidAfter);

    return Object.freeze({
      userId: user.id.toString(),
      email: user.email.toString(),
      displayName: user.displayName,
      avatarUrl: user.avatarObjectPath
        ? `/users/me/avatar/content?v=${user.version.toString()}`
        : user.avatarUrl,
      status: UserStatus.ACTIVE,
    });
  }

  private mapResolutionError(error: unknown): SessionError | HttpException {
    if (error instanceof UserDomainError) {
      switch (error.code) {
        case UserErrorCode.IDENTITY_DELETED:
          return accountDeletedException();
        case UserErrorCode.IDENTITY_CONFLICT:
        case UserErrorCode.EMAIL_ALREADY_IN_USE:
          return new SessionError(IdentityErrorCode.IDENTITY_CONFLICT, { cause: error });
        case UserErrorCode.PERSISTENCE_FAILURE:
        case UserErrorCode.CONCURRENT_MODIFICATION:
          return new SessionError(SessionErrorCode.SESSION_RESOLUTION_UNAVAILABLE, {
            cause: error,
          });
        case UserErrorCode.DATA_INTEGRITY_VIOLATION:
        case UserErrorCode.INVALID_AUTH_IDENTITY:
        case UserErrorCode.INVALID_AVATAR_URL:
        case UserErrorCode.INVALID_DISPLAY_NAME:
        case UserErrorCode.INVALID_EMAIL:
        case UserErrorCode.INVALID_STATUS_TRANSITION:
        case UserErrorCode.INVALID_USER_ID:
        case UserErrorCode.INVALID_USER_STATE:
        case UserErrorCode.USER_ALREADY_EXISTS:
        case UserErrorCode.USER_NOT_FOUND:
          break;
      }
    }

    return new SessionError(SessionErrorCode.SESSION_RESOLUTION_FAILED, { cause: error });
  }
}
