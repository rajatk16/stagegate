import type { IdentityErrorCode, SessionErrorCode } from '@stagegate/contracts';

export type SessionFailureCode =
  | SessionErrorCode
  | IdentityErrorCode.IDENTITY_CONFLICT
  | IdentityErrorCode.ACCOUNT_SUSPENDED
  | IdentityErrorCode.ACCOUNT_DELETED
  | IdentityErrorCode.ACCOUNT_INACTIVE;
