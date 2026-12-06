import { HttpException } from '@nestjs/common';

import { IdentityErrorCode } from '@stagegate/contracts';

import { AuthenticationError, toAuthenticationHttpException } from '../../auth';
import { IDENTITY_HTTP_STATUS } from '../constants';
import { IdentityError } from '../errors';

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
