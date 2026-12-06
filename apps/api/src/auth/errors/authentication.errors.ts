import { ERROR_MESSAGES } from '../constants';

import type { AuthenticationErrorCode } from '@stagegate/contracts';

export class AuthenticationError extends Error {
  constructor(
    public readonly code: AuthenticationErrorCode,
    options?: ErrorOptions,
  ) {
    super(ERROR_MESSAGES[code], options);

    this.name = 'AuthenticationError';
  }
}
