import { HttpStatus } from '@nestjs/common';

import { AccountErrorCode, EmailChangeStatus, UserStatus } from '@stagegate/contracts';

import { AccountError } from '../errors';

import type { EmailChangeDocument } from '../types';

export const assertEmailChangeAllowed = (status: UserStatus): void => {
  if (status !== UserStatus.ACTIVE) {
    throw new AccountError(
      HttpStatus.FORBIDDEN,
      AccountErrorCode.EMAIL_CHANGE_LIFECYCLE_CONFLICT,
      'Email changes require an active account.',
    );
  }
};

export const assertEmailChanged = (currentEmail: string, requestedEmail: string) => {
  if (currentEmail === requestedEmail) {
    throw new AccountError(
      HttpStatus.BAD_REQUEST,
      AccountErrorCode.EMAIL_UNCHANGED,
      'Enter a different email address.',
    );
  }
};

export const assertNoPendingEmailChange = (change: EmailChangeDocument | null): void => {
  if (change && change.status !== EmailChangeStatus.COMPLETED) {
    throw new AccountError(
      HttpStatus.CONFLICT,
      AccountErrorCode.EMAIL_CHANGE_ALREADY_PENDING,
      'An email change is already in progress.',
    );
  }
};

export const resolveEmailChangeStatus = (
  change: EmailChangeDocument,
  now = Date.now(),
): EmailChangeStatus => {
  if (change.status === EmailChangeStatus.COMPLETED) {
    return EmailChangeStatus.COMPLETED;
  }

  if (change.status === EmailChangeStatus.EXPIRED || change.expiresAt.toMillis() <= now) {
    return EmailChangeStatus.EXPIRED;
  }

  return EmailChangeStatus.PENDING_VERIFICATION;
};
