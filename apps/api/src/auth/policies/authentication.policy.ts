import { AuthenticationErrorCode } from '@stagegate/contracts';

import { JWT_PATTERN, MAX_ID_TOKEN_LENGTH } from '../constants';
import { FirebaseSignInProvider } from '../enums';
import { AuthenticationError } from '../errors';

export const assertIdTokenFormat: (token: unknown) => asserts token is string = (token) => {
  if (
    typeof token !== 'string' ||
    token.length === 0 ||
    token.length > MAX_ID_TOKEN_LENGTH ||
    !JWT_PATTERN.test(token)
  ) {
    throw new AuthenticationError(AuthenticationErrorCode.INVALID_ID_TOKEN);
  }
};

export const resolveSignInProvider = (provider: unknown): FirebaseSignInProvider => {
  switch (provider) {
    case FirebaseSignInProvider.PASSWORD:
      return FirebaseSignInProvider.PASSWORD;
    case FirebaseSignInProvider.GOOGLE:
      return FirebaseSignInProvider.GOOGLE;
    default:
      throw new AuthenticationError(AuthenticationErrorCode.UNSUPPORTED_AUTH_PROVIDER);
  }
};
