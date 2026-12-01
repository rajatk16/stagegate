import { HttpException, HttpStatus } from "@nestjs/common";

import { AuthenticationErrorCode } from "@stagegate/contracts";

import { AuthenticationError } from "../../domain/errors/authentication.errors";

const AUTHENTICATION_HTTP_STATUS: Readonly<
  Record<AuthenticationErrorCode, HttpStatus>
> = {
  [AuthenticationErrorCode.AUTHORIZATION_HEADER_MISSING]: HttpStatus.UNAUTHORIZED,
  [AuthenticationErrorCode.AUTHORIZATION_HEADER_INVALID]: HttpStatus.UNAUTHORIZED,
  [AuthenticationErrorCode.INVALID_ID_TOKEN]: HttpStatus.UNAUTHORIZED,
  [AuthenticationErrorCode.ID_TOKEN_EXPIRED]: HttpStatus.UNAUTHORIZED,
  [AuthenticationErrorCode.ID_TOKEN_REVOKED]: HttpStatus.UNAUTHORIZED,
  [AuthenticationErrorCode.ACCOUNT_DISABLED]: HttpStatus.UNAUTHORIZED,
  [AuthenticationErrorCode.ACCOUNT_NOT_FOUND]: HttpStatus.UNAUTHORIZED,
  [AuthenticationErrorCode.EMAIL_REQUIRED]: HttpStatus.FORBIDDEN,
  [AuthenticationErrorCode.EMAIL_NOT_VERIFIED]: HttpStatus.FORBIDDEN,
  [AuthenticationErrorCode.INVALID_IDENTITY]: HttpStatus.UNAUTHORIZED,
  [AuthenticationErrorCode.IDENTITY_CONFLICT]: HttpStatus.UNAUTHORIZED,
  [AuthenticationErrorCode.UNSUPPORTED_AUTH_PROVIDER]: HttpStatus.FORBIDDEN,
  [AuthenticationErrorCode.AUTHENTICATION_UNAVAILABLE]: HttpStatus.SERVICE_UNAVAILABLE,
};

export const toAuthenticationHttpException = (error: AuthenticationError): HttpException => {
  const status = AUTHENTICATION_HTTP_STATUS[error.code];

  return new HttpException(
    {
      statusCode: status,
      code: error.code,
      message: error.message
    },
    status
  );
}

export const rethrowAuthenticationHttpError = (
  error: unknown
): never => {
  if (error instanceof AuthenticationError) {
    throw toAuthenticationHttpException(error);
  }

  throw error;
}
