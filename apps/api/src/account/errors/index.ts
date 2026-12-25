import { HttpException, HttpStatus } from '@nestjs/common';

import { AccountErrorCode } from '@stagegate/contracts';

export class AccountError extends HttpException {
  constructor(status: HttpStatus, code: AccountErrorCode, message: string) {
    super({ code, message }, status);
  }
}

export class DeletionIntegrityError extends Error {
  constructor(readonly code: string) {
    super(code);
    this.name = 'DeletionIntegrityError';
  }
}

export class DeletionLeaseLostError extends Error {
  constructor() {
    super('Deletion worker lease lost.');
    this.name = 'DeletionLeaseLostError';
  }
}

export const accountNotFound = (): AccountError =>
  new AccountError(
    HttpStatus.NOT_FOUND,
    AccountErrorCode.ACCOUNT_NOT_FOUND,
    'Account could not be found.',
  );

export const accountVersionConflict = (): AccountError =>
  new AccountError(
    HttpStatus.CONFLICT,
    AccountErrorCode.ACCOUNT_VERSION_CONFLICT,
    'Your account has changed. Reload and try again.',
  );

export const accountIdentityConflict = (): AccountError =>
  new AccountError(
    HttpStatus.CONFLICT,
    AccountErrorCode.ACCOUNT_IDENTITY_CONFLICT,
    'Your account identity could not be verified.',
  );

export const sessionRevocationPending = (): AccountError =>
  new AccountError(
    HttpStatus.CONFLICT,
    AccountErrorCode.ACCOUNT_SESSION_REVOCATION_PENDING,
    'Previous sessions are still being revoked. Try again shortly.',
  );

export const sessionRevocationFailed = (): AccountError =>
  new AccountError(
    HttpStatus.SERVICE_UNAVAILABLE,
    AccountErrorCode.ACCOUNT_SESSION_REVOCATION_FAILED,
    'Account recovery is temporarily unavailable.',
  );

export const freshAuthenticationRequired = (): AccountError =>
  new AccountError(
    HttpStatus.FORBIDDEN,
    AccountErrorCode.ACCOUNT_FRESH_AUTHENTICATION_REQUIRED,
    'Authenticate again before continuing.',
  );

export const accountOperationUnavailable = (): AccountError =>
  new AccountError(
    HttpStatus.SERVICE_UNAVAILABLE,
    AccountErrorCode.ACCOUNT_OPERATION_UNAVAILABLE,
    'This account operation is currently unavailable.',
  );
