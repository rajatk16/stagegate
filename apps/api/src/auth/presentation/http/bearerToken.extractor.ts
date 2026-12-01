import { AuthenticationErrorCode } from "@stagegate/contracts";

import { AuthenticationError } from "../../domain/errors/authentication.errors";
import { assertIdTokenFormat, MAX_AUTHORIZATION_HEADER_LENGTH } from "../../domain/policies/authentication.policy";

export type AuthorizationHeader = string | readonly string[] | undefined;

const BEARER_PATTERN = /^Bearer +([A-Za-z0-9_.-]+)$/i;

export interface AuthenticationHttpRequest {
  readonly headers: {
    readonly authorization?: AuthorizationHeader;
  }
  readonly rawHeaders?: readonly string[];
}

export const extractBearerToken = (authorization: AuthorizationHeader): string => {
  if (authorization === undefined) {
    throw new AuthenticationError(AuthenticationErrorCode.AUTHORIZATION_HEADER_MISSING)
  }

  if (typeof authorization !== 'string' || authorization.length > MAX_AUTHORIZATION_HEADER_LENGTH) {
    throw new AuthenticationError(AuthenticationErrorCode.AUTHORIZATION_HEADER_INVALID);
  }

  const match = BEARER_PATTERN.exec(authorization);

  if (!match?.[1]) {
    throw new AuthenticationError(AuthenticationErrorCode.AUTHORIZATION_HEADER_INVALID)
  }

  const token = match[1];

  assertIdTokenFormat(token);

  return token;
}

export const extractRequestBearerToken = (request: AuthenticationHttpRequest): string => {
  if (request.rawHeaders) {
    let authorizationCount = 0;

    for (
      let index = 0;
      index < request.rawHeaders.length;
      index += 2
    ) {
      const headerName = request.rawHeaders[index];

      if (
        headerName?.toLowerCase() === 'authorization'
      ) {
        authorizationCount += 1;
      }
    }

    if (authorizationCount > 1) {
      throw new AuthenticationError(AuthenticationErrorCode.AUTHORIZATION_HEADER_INVALID);
    }
  }

  return extractBearerToken(request.headers.authorization)
}
