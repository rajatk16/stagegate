import { IDENTITY_ERROR_MESSAGES } from '../constants';

import type { IdentityErrorCode } from '@stagegate/contracts';

export class IdentityError extends Error {
  constructor(public readonly code: IdentityErrorCode) {
    super(IDENTITY_ERROR_MESSAGES[code]);

    this.name = 'IdentityError';
  }
}
