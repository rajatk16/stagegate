import type { UserStatus } from '../users/userStatus.js';

export enum AccountLifecycleAction {
  DEACTIVATE = 'DEACTIVATE',
  REACTIVATE = 'REACTIVATE',
  DELETE = 'DELETE',
}

export enum AccountSessionRevocationStatus {
  NOT_REQUIRED = 'NOT_REQUIRED',
  PENDING = 'PENDING',
  PROCESSING = 'PROCESSING',
  RETRY = 'RETRY',
  COMPLETED = 'COMPLETED',
  FAILED = 'FAILED',
}

export interface AccountDetails {
  readonly userId: string;
  readonly email: string;
  readonly status: UserStatus;
  readonly version: number;
  readonly createdAt: string;
  readonly deactivatedAt: string | null;
}

export interface AccountLifecycleStatus {
  readonly status: UserStatus;
  readonly canReactivate: boolean;
  readonly canDelete: boolean;
  readonly deactivatedAt: string | null;
  readonly sessionRevocation: {
    readonly status: AccountSessionRevocationStatus;
    readonly completedAt: string | null;
  };
}

export interface DeactivateAccountRequest {
  confirmation: 'DEACTIVATE';
  expectedVersion: number;
}

export interface DeleteAccountRequest {
  confirmation: 'DELETE';
}

export interface AccountLifecycleResponse {
  readonly status: UserStatus;
}

export interface DeactivateAccountResponse extends AccountLifecycleResponse {
  readonly sessionRevocationStatus: AccountSessionRevocationStatus.PENDING;
}

export interface ChangeAccountEmailRequest {
  email: string;
}

export interface ChangeAccountEmailResponse {
  readonly email: string;
  readonly expiresAt: string;
}

export enum AccountDeletionJobStatus {
  PENDING = 'PENDING',
  PROCESSING = 'PROCESSING',
  RETRY = 'RETRY',
  COMPLETED = 'COMPLETED',
  FAILED = 'FAILED',
}

export interface AccountDeletionResponse {
  readonly accepted: true;
}
