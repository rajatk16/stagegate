import axios from 'axios';
import { FirebaseError } from 'firebase/app';

import { isApiError } from '@stagegate/apiClient';
import { AccountErrorCode } from '@stagegate/contracts';

import type { AuthFailure } from '../types';

const ERROR_MESSAGES: Readonly<Record<string, string>> = {
  ACCOUNT_FRESH_AUTHENTICATION_REQUIRED: 'Sign in again to continue.',
  ACCOUNT_SESSION_REVOCATION_PENDING:
    'Previous sessions are still being revoked. Try again shortly.',
  ACCOUNT_SESSION_REVOCATION_FAILED:
    'Account recovery is temporarily unavailable. Try again later.',
  ACCOUNT_VERSION_CONFLICT: 'Your account has changed. Reload and try again.',
  'auth/invalid-credential': 'The email or password is incorrect.',
  'auth/wrong-password': 'The email or password is incorrect.',
  'auth/user-not-found': 'The email or password is incorrect.',
  'auth/invalid-email': 'Enter a valid email address.',
  'auth/email-already-in-use': 'An account may already exist. Try signing in.',
  'auth/weak-password': 'Choose a stronger password.',
  'auth/too-many-requests': 'Too many attempts. Please try again later.',
  'auth/network-request-failed': 'Unable to connect. Check your internet connection.',
  'auth/popup-closed-by-user': 'The sign-in window was closed.',
  'auth/cancelled-popup-request': 'The sign-in request was cancelled.',
  'auth/popup-blocked': 'Allow popups in your browser and try again.',
  'auth/account-exists-with-different-credential':
    'Sign in using your existing method, then link Google from account security.',
  'auth/credential-already-in-use': 'This credential belongs to another account.',
  'auth/provider-already-linked': 'This sign-in provider is already linked.',
  'auth/requires-recent-login': 'Sign in again to continue.',
  'auth/user-disabled': 'This account is currently disabled.',
  'auth/user-token-expired': 'Your session has expired. Sign in again.',
  'auth/invalid-user-token': 'Your session is no longer valid.',
  'auth/user-mismatch': 'Use the credentials belonging to your current account.',
  'auth/expired-action-code': 'This link has expired. Request a new link.',
  'auth/invalid-action-code': 'This link is invalid or has already been used.',
  'auth/operation-not-allowed': 'This authentication method is unavailable.',
  ID_TOKEN_EXPIRED: 'Your session has expired.',
  ID_TOKEN_REVOKED: 'Your session has been revoked. Sign in again.',
  INVALID_ID_TOKEN: 'Your session is no longer valid.',
  ACCOUNT_DISABLED: 'This account is currently disabled.',
  ACCOUNT_NOT_FOUND: 'This account is no longer available.',
  ACCOUNT_SUSPENDED: 'Your StageGate account is suspended.',
  ACCOUNT_INACTIVE: 'Your StageGate account is inactive.',
  [AccountErrorCode.ACCOUNT_DELETED]: 'Your StageGate account is no longer available.',
  [AccountErrorCode.ACCOUNT_DELETION_PENDING]:
    'Your permanent account deletion request is being processed.',
  EMAIL_NOT_VERIFIED: 'Verify your email address to continue.',
  [AccountErrorCode.EMAIL_CHANGE_RECONCILIATION_REQUIRED]:
    'Your email address has changed. Complete account synchronization.',
  [AccountErrorCode.EMAIL_RECOVERY_REQUIRED]: 'Your account requires email recovery.',
  [AccountErrorCode.EMAIL_RECOVERY_CONFLICT]:
    'Your email address could not be recovered automatically. Contact support.',
  EMAIL_REQUIRED: 'An email address is required.',
  IDENTITY_NOT_ACTIVATED: 'Your StageGate account requires activation.',
  IDENTITY_CONFLICT: 'Your account identity could not be resolved safely. Contact support.',
  UNSUPPORTED_AUTH_PROVIDER: 'This sign-in method is not supported.',
  RECENT_AUTHENTICATION_REQUIRED: 'Confirm your identity again to continue.',
  AUTHENTICATION_UNAVAILABLE: 'Authentication is temporarily unavailable.',
  IDENTITY_ACTIVATION_UNAVAILABLE: 'Account activation is temporarily unavailable.',
  SESSION_RESOLUTION_UNAVAILABLE: 'Unable to load your account. Try again shortly.',
  SESSION_REVOCATION_UNAVAILABLE: 'Unable to revoke sessions. Try again shortly.',
  AUTH_SESSION_CHANGED: 'Your authentication session changed. Please try again.',
  ACCOUNT_DEACTIVATED: 'Your account is deactivated. You can request reactivation.',
  EMAIL_CHANGE_IDENTITY_MISMATCH: 'Your email change could not be matched safely to your account.',
  EMAIL_CHANGE_STATE_INVALID: 'This email change could not be completed safely.',
  EMAIL_CHANGE_LIFECYCLE_CONFLICT: 'Your current account status prevents this email change.',
  EMAIL_CHANGE_ALREADY_PENDING: 'An email change is already pending.',
  EMAIL_CHANGE_RESERVATION_CONFLICT: 'This email address is not currently available.',
  EMAIL_RESERVATION_RELEASE_UNSAFE: 'Your previous email change requires further resolution.',
  EMAIL_CHANGE_SEND_FAILED:
    'Your verification email could not be sent. Check the pending request before trying again.',
  ACCOUNT_OPERATION_IN_PROGRESS: 'Another account operation is already in progress.',
  ACCOUNT_REACTIVATION_UNAVAILABLE: 'Your account is not currently eligible for reactivation.',
  ACCOUNT_DELETION_UNAVAILABLE: 'Your account is not currently eligible for deletion.',
};

export class AuthClientError extends Error {
  constructor(public readonly code: string) {
    super(ERROR_MESSAGES[code] ?? 'Unable to complete the authentication operation.');

    this.name = 'AuthClientError';
  }
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null;

const getApiErrorCode = (body: unknown): string | undefined => {
  if (!isRecord(body)) {
    return undefined;
  }

  const nestedError = isRecord(body['error']) ? body['error'] : undefined;
  const code = nestedError?.['code'] ?? body['code'];

  return typeof code === 'string' ? code : undefined;
};

export const getAuthErrorCode = (error: unknown): string => {
  if (error instanceof FirebaseError || error instanceof AuthClientError) {
    return error.code;
  }

  if (isApiError(error)) {
    return error.code;
  }

  if (axios.isAxiosError(error)) {
    const body: unknown = error.response?.data;
    const code = getApiErrorCode(body);

    if (code) {
      return code;
    }

    if (!error.response) {
      return 'AUTHENTICATION_UNAVAILABLE';
    }
  }

  return 'AUTHENTICATION_FAILED';
};

export const normalizeAuthError = (error: unknown): AuthFailure => {
  const code = getAuthErrorCode(error);

  return {
    code,
    message: ERROR_MESSAGES[code] ?? 'Something went wrong. Please try again.',
  };
};

const TERMINAL_SESSION_ERRORS = new Set<string>([
  'ID_TOKEN_REVOKED',
  'INVALID_ID_TOKEN',
  'ACCOUNT_DISABLED',
  'ACCOUNT_NOT_FOUND',
  'ACCOUNT_DELETED',
  'INVALID_IDENTITY',
  'auth/user-disabled',
  'auth/user-token-expired',
  'auth/invalid-user-token',
  'auth/user-not-found',
]);

const BLOCKED_ACCOUNT_ERRORS = new Set<string>([
  'ACCOUNT_SUSPENDED',
  'ACCOUNT_INACTIVE',
  'ACCOUNT_DEACTIVATED',
  'ACCOUNT_DELETION_PENDING',
  'IDENTITY_CONFLICT',
  'EMAIL_REQUIRED',
  'UNSUPPORTED_AUTH_PROVIDER',
  'EMAIL_CHANGE_RECONCILIATION_REQUIRED',
  'EMAIL_CHANGE_IDENTITY_MISMATCH',
  'EMAIL_RECOVERY_REQUIRED',
  'EMAIL_RECOVERY_CONFLICT',
]);

const EMAIL_RECOVERY_ERRORS = new Set<string>([
  AccountErrorCode.EMAIL_CHANGE_RECONCILIATION_REQUIRED,
  AccountErrorCode.EMAIL_RECOVERY_REQUIRED,
  AccountErrorCode.EMAIL_RECOVERY_CONFLICT,
]);

export const isEmailRecoveryErrorCode = (code: string): boolean => EMAIL_RECOVERY_ERRORS.has(code);

export const isTerminalSessionError = (error: unknown): boolean =>
  TERMINAL_SESSION_ERRORS.has(getAuthErrorCode(error));

export const isBlockedAccountError = (error: unknown): boolean => {
  const code = getAuthErrorCode(error);

  return BLOCKED_ACCOUNT_ERRORS.has(code) || isEmailRecoveryErrorCode(code);
};
