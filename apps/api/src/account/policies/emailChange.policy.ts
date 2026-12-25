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

// Expiration does not resolve the request or release its reservation.
export const isTerminalEmailChange = (status: EmailChangeStatus): boolean =>
  status === EmailChangeStatus.COMPLETED ||
  status === EmailChangeStatus.RECOVERED ||
  status === EmailChangeStatus.ABANDONED;

export const assertNoPendingEmailChange = (change: EmailChangeDocument | null): void => {
  if (change && !isTerminalEmailChange(change.status)) {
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
  if (isTerminalEmailChange(change.status)) {
    return change.status;
  }

  if (change.status === EmailChangeStatus.EXPIRED || change.expiresAt.toMillis() <= now) {
    return EmailChangeStatus.EXPIRED;
  }

  return EmailChangeStatus.PENDING_VERIFICATION;
};
