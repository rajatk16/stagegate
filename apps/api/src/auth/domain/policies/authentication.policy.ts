import { AuthenticationErrorCode } from "@stagegate/contracts";

import { AuthenticationError } from "../errors/authentication.errors";
import { FirebaseSignInProvider } from "../models/verifiedFirebaseIdentity";

export const MAX_ID_TOKEN_LENGTH = 16_384;

export const MAX_AUTHORIZATION_HEADER_LENGTH = MAX_ID_TOKEN_LENGTH + 32;

const JWT_PATTERN = /^[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]*$/;

export const assertIdTokenFormat: (token: unknown) => asserts token is string = (
  token,
) => {
  if (typeof token !== 'string' || token.length === 0 || token.length > MAX_ID_TOKEN_LENGTH || !JWT_PATTERN.test(token)) {
    throw new AuthenticationError(
      AuthenticationErrorCode.INVALID_ID_TOKEN
    )
  }
}

export const resolveSignInProvider = (provider: unknown): FirebaseSignInProvider => {
  switch(provider) {
    case FirebaseSignInProvider.PASSWORD:
      return FirebaseSignInProvider.PASSWORD;
    case FirebaseSignInProvider.GOOGLE:
      return FirebaseSignInProvider.GOOGLE;
    default:
      throw new AuthenticationError(
        AuthenticationErrorCode.UNSUPPORTED_AUTH_PROVIDER
      );
  }
}
