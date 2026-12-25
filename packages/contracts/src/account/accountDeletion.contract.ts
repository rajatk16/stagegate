export const ACCOUNT_DELETION_CONFIRMATION = 'DELETE MY ACCOUNT';

export enum AccountDeletionStatus {
  PENDING = 'PENDING',
  RUNNING = 'RUNNING',
  RETRY_WAIT = 'RETRY_WAIT',
  MANUAL_REVIEW = 'MANUAL_REVIEW',
  COMPLETED = 'COMPLETED',
}

export enum AccountDeletionStage {
  DELETE_AUTH_IDENTITY = 'DELETE_AUTH_IDENTITY',
  DELETE_STORAGE = 'DELETE_STORAGE',
  DELETE_PERSONAL_DATA = 'DELETE_PERSONAL_DATA',
  FINALIZE = 'FINALIZE',
  COMPLETED = 'COMPLETED',
}

export interface DeleteAccountRequest {
  confirmation: typeof ACCOUNT_DELETION_CONFIRMATION;
}

export interface AccountDeletionResponse {
  readonly deletionId: string;
  readonly status: AccountDeletionStatus;
  readonly requestedAt: string;
}

export interface AccountDeletionStatusResponse {
  readonly deletion: AccountDeletionResponse | null;
}
