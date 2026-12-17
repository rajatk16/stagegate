import { HttpException, HttpStatus } from '@nestjs/common';

import { AccountErrorCode } from '@stagegate/contracts';

export const assertSessionValidity = (
  authenticated: number,
  sessionValidAfter: number | null | undefined,
) => {
  if (sessionValidAfter === null || sessionValidAfter === undefined) {
    return;
  }

  if (!Number.isSafeInteger(sessionValidAfter) || sessionValidAfter < 0) {
    throw new HttpException(
      {
        code: 'ACCOUNT_SESSION_STATE_INVALID',
        message: 'Account session could not be verified',
      },
      HttpStatus.INTERNAL_SERVER_ERROR,
    );
  }

  if (!Number.isSafeInteger(authenticated) || authenticated < sessionValidAfter) {
    throw new HttpException(
      {
        code: AccountErrorCode.ACCOUNT_FRESH_AUTHENTICATION_REQUIRED,
        message: 'Sign in again to continue.',
      },
      HttpStatus.UNAUTHORIZED,
    );
  }
};
