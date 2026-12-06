import { HttpException } from '@nestjs/common';

import { AUTHENTICATION_HTTP_STATUS } from '../constants';
import { AuthenticationError } from '../errors';

export const toAuthenticationHttpException = (error: AuthenticationError): HttpException => {
  const status = AUTHENTICATION_HTTP_STATUS[error.code];

  return new HttpException(
    {
      statusCode: status,
      code: error.code,
      message: error.message,
    },
    status,
  );
};

export const rethrowAuthenticationHttpError = (error: unknown): never => {
  if (error instanceof AuthenticationError) {
    throw toAuthenticationHttpException(error);
  }

  throw error;
};
