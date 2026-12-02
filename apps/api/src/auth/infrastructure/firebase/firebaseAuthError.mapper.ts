import { AuthenticationErrorCode } from '@stagegate/contracts';

import { AuthenticationError } from '../../domain/errors/authentication.errors';

const FIREBASE_AUTH_ERROR_MAP: Readonly<Partial<Record<string, AuthenticationErrorCode>>> = {
  'auth/invalid-id-token': AuthenticationErrorCode.INVALID_ID_TOKEN,
  'auth/argument-error': AuthenticationErrorCode.INVALID_ID_TOKEN,
  'auth/id-token-expired': AuthenticationErrorCode.ID_TOKEN_EXPIRED,
  'auth/id-token-revoked': AuthenticationErrorCode.ID_TOKEN_REVOKED,
  'auth/user-disabled': AuthenticationErrorCode.ACCOUNT_DISABLED,
  'auth/user-not-found': AuthenticationErrorCode.ACCOUNT_NOT_FOUND,
  'auth/invalid-uid': AuthenticationErrorCode.INVALID_IDENTITY,
  'auth/tenant-id-mismatch': AuthenticationErrorCode.INVALID_IDENTITY,
  'auth/invalid-tenant-id': AuthenticationErrorCode.INVALID_IDENTITY,
  'auth/internal-error': AuthenticationErrorCode.AUTHENTICATION_UNAVAILABLE,
  'auth/network-request-failed': AuthenticationErrorCode.AUTHENTICATION_UNAVAILABLE,
  'auth/too-many-requests': AuthenticationErrorCode.AUTHENTICATION_UNAVAILABLE,
  'auth/quota-exceeded': AuthenticationErrorCode.AUTHENTICATION_UNAVAILABLE,
  'auth/insufficient-permission': AuthenticationErrorCode.AUTHENTICATION_UNAVAILABLE,
  'auth/invalid-credential': AuthenticationErrorCode.AUTHENTICATION_UNAVAILABLE,
  'auth/project-not-found': AuthenticationErrorCode.AUTHENTICATION_UNAVAILABLE,
};

const getFirebaseErrorCode = (error: unknown): string | undefined => {
  if (typeof error !== 'object' || error === null || !('code' in error)) {
    return undefined;
  }

  return typeof error.code === 'string' ? error.code : undefined;
};

export const mapFirebaseAuthenticationError = (error: unknown): AuthenticationError => {
  if (error instanceof AuthenticationError) {
    return error;
  }

  const firebaseCode = getFirebaseErrorCode(error);

  const code =
    firebaseCode && Object.prototype.hasOwnProperty.call(FIREBASE_AUTH_ERROR_MAP, firebaseCode)
      ? FIREBASE_AUTH_ERROR_MAP[firebaseCode]
      : undefined;

  return new AuthenticationError(code ?? AuthenticationErrorCode.AUTHENTICATION_UNAVAILABLE);
};
