import { ACCOUNT_RECOVERY_ROUTES } from './accountNavigation';

const DEACTIVATED_ACCOUNT_ERRORS = new Set(['ACCOUNT_DEACTIVATED']);

const EMAIL_RECOVERY_ERRORS = new Set([
  'EMAIL_CHANGE_RECONCILIATION_REQUIRED',
  'EMAIL_CHANGE_IDENTITY_MISMATCH',
  'EMAIL_RECOVERY_REQUIRED',
  'EMAIL_RECOVERY_CONFLICT',
]);

const NON_RETRYABLE_EMAIL_RECOVERY_ERRORS = new Set([
  'EMAIL_RECOVERY_CONFLICT',
  'EMAIL_CHANGE_STATE_INVALID',
  'EMAIL_CHANGE_RESERVATION_CONFLICT',
  'EMAIL_RESERVATION_RELEASE_UNSAFE',
]);

export const isDeactivatedAccountError = (code: string): boolean =>
  DEACTIVATED_ACCOUNT_ERRORS.has(code);

export const isEmailRecoveryError = (code: string): boolean => EMAIL_RECOVERY_ERRORS.has(code);

export const requiresAssistedEmailRecovery = (code: string): boolean =>
  NON_RETRYABLE_EMAIL_RECOVERY_ERRORS.has(code);

export const resolveAccountLifecycleRoute = (code: string): string => {
  if (code === 'ACCOUNT_DELETION_PENDING') {
    return ACCOUNT_RECOVERY_ROUTES.DELETION_STATUS;
  }

  if (isDeactivatedAccountError(code)) {
    return ACCOUNT_RECOVERY_ROUTES.RECOVERY_ACCOUNT;
  }

  if (isEmailRecoveryError(code)) {
    return ACCOUNT_RECOVERY_ROUTES.RECOVER_EMAIL;
  }

  return '/auth/status';
};
