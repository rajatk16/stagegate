import { EmailChangeStatus, UserStatus } from '@stagegate/contracts';

import { EmailRecoveryDecision } from '../enums';

import type { EmailRecoveryInput } from '../types';

export const resolveEmailRecovery = (input: EmailRecoveryInput): EmailRecoveryDecision => {
  if (input.userStatus !== UserStatus.ACTIVE) {
    return EmailRecoveryDecision.ACCOUNT_UNAVAILABLE;
  }

  if (input.persistedEmail === input.verifiedEmail) {
    return EmailRecoveryDecision.ALREADY_SYNCHRONIZED;
  }

  const change = input.change;

  if (!change || change.userId !== input.userId || change.firebaseUid !== input.firebaseUid) {
    return EmailRecoveryDecision.ASSISTED_RECOVERY_REQUIRED;
  }

  const forward =
    (change.status === EmailChangeStatus.PENDING_VERIFICATION ||
      change.status === EmailChangeStatus.EXPIRED) &&
    input.persistedEmail === change.previousEmail &&
    input.verifiedEmail === change.requestedEmail;

  if (forward) {
    return EmailRecoveryDecision.FORWARD_RECONCILIATION;
  }

  const reverse =
    change.status === EmailChangeStatus.COMPLETED &&
    input.persistedEmail === change.requestedEmail &&
    input.verifiedEmail === change.previousEmail;

  if (reverse) {
    return EmailRecoveryDecision.REVERSE_RECONCILIATION;
  }

  return EmailRecoveryDecision.ASSISTED_RECOVERY_REQUIRED;
};
