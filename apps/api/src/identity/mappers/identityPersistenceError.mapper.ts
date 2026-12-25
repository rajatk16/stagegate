import { IdentityErrorCode } from '@stagegate/contracts';

import { IdentityError } from '../errors';

const getErrorCode = (error: unknown): string | undefined => {
  if (typeof error !== 'object' || error === null || !('code' in error)) {
    return undefined;
  }

  return typeof error.code === 'string' ? error.code : undefined;
};

export const mapIdentityPersistenceError = (error: unknown): IdentityError => {
  if (error instanceof IdentityError) {
    return error;
  }

  switch (getErrorCode(error)) {
    case 'IDENTITY_DELETED':
      return new IdentityError(IdentityErrorCode.ACCOUNT_DELETED);

    case 'IDENTITY_CONFLICT':
    case 'EMAIL_ALREADY_IN_USE':
      return new IdentityError(IdentityErrorCode.IDENTITY_CONFLICT);

    case 'PERSISTENCE_FAILURE':
    case 'CONCURRENT_MODIFICATION':
      return new IdentityError(IdentityErrorCode.IDENTITY_ACTIVATION_UNAVAILABLE);

    case 'DATA_INTEGRITY_VIOLATION':
    case 'USER_NOT_FOUND':
    case 'USER_ALREADY_EXISTS':
    case 'INVALID_USER_STATE':
    case 'INVALID_USER_ID':
    case 'INVALID_EMAIL':
    case 'INVALID_DISPLAY_NAME':
    case 'INVALID_AVATAR_URL':
    case 'INVALID_AUTH_IDENTITY':
    case undefined:
    default:
      return new IdentityError(IdentityErrorCode.IDENTITY_ACTIVATION_FAILED);
  }
};
