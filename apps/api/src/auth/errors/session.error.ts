import { SESSION_ERROR_MESSAGES } from '../constants';

import type { SessionFailureCode } from '../types';

export class SessionError extends Error {
  constructor(
    public readonly code: SessionFailureCode,
    options?: ErrorOptions,
  ) {
    super(SESSION_ERROR_MESSAGES[code], options);

    this.name = 'SessionError';
  }
}
