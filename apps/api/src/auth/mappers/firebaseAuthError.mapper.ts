import { AuthenticationErrorCode } from '@stagegate/contracts';

import { FIREBASE_AUTH_ERROR_MAP } from '../constants';
import { AuthenticationError } from '../errors';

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
