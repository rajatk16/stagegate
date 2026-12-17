import { HttpException } from '@nestjs/common';

import { SessionErrorCode } from '@stagegate/contracts';

import { SESSION_HTTP_STATUS } from '../constants';
import { SessionError, AuthenticationError } from '../errors';

import { toAuthenticationHttpException } from './authenticationHttpError.mapper';

export const toSessionHttpException = (error: SessionError): HttpException => {
  const status = SESSION_HTTP_STATUS[error.code];

  return new HttpException(
    {
      statusCode: status,
      code: error.code,
      message: error.message,
    },
    status,
  );
};

export const toRequestAuthenticationHttpException = (error: unknown): HttpException => {
  if (error instanceof HttpException) {
    return error;
  }

  if (error instanceof AuthenticationError) {
    return toAuthenticationHttpException(error);
  }

  if (error instanceof SessionError) {
    return toSessionHttpException(error);
  }

  return toSessionHttpException(new SessionError(SessionErrorCode.SESSION_RESOLUTION_FAILED));
};
