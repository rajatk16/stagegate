import { HttpException, HttpStatus } from '@nestjs/common';

import { IdentityErrorCode } from '@stagegate/contracts';

import { AuthenticationError, toAuthenticationHttpException } from '../../auth';
import { IdentityError } from '../domain/identity.errors';

const IDENTITY_HTTP_STATUS: Readonly<Record<IdentityErrorCode, HttpStatus>> = {
  [IdentityErrorCode.IDENTITY_CONFLICT]: HttpStatus.CONFLICT,
  [IdentityErrorCode.ACCOUNT_SUSPENDED]: HttpStatus.FORBIDDEN,
  [IdentityErrorCode.ACCOUNT_DELETED]: HttpStatus.FORBIDDEN,
  [IdentityErrorCode.ACCOUNT_INACTIVE]: HttpStatus.FORBIDDEN,
  [IdentityErrorCode.IDENTITY_ACTIVATION_FAILED]: HttpStatus.INTERNAL_SERVER_ERROR,
  [IdentityErrorCode.IDENTITY_ACTIVATION_UNAVAILABLE]: HttpStatus.SERVICE_UNAVAILABLE,
};

export const toIdentityHttpException = (error: IdentityError): HttpException => {
  const status = IDENTITY_HTTP_STATUS[error.code];

  return new HttpException(
    {
      statusCode: status,
      code: error.code,
      message: error.message,
    },
    status,
  );
};

export const toActivationHttpException = (error: unknown): HttpException => {
  if (error instanceof AuthenticationError) {
    return toAuthenticationHttpException(error);
  }

  if (error instanceof IdentityError) {
    return toIdentityHttpException(error);
  }

  if (error instanceof HttpException) {
    return error;
  }

  return toIdentityHttpException(new IdentityError(IdentityErrorCode.IDENTITY_ACTIVATION_FAILED));
};
