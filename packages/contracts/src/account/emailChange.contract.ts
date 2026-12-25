export enum EmailChangeStatus {
  PENDING_VERIFICATION = 'PENDING_VERIFICATION',
  COMPLETED = 'COMPLETED',
  RECOVERED = 'RECOVERED',
  ABANDONED = 'ABANDONED',
  EXPIRED = 'EXPIRED',
}

export interface RequestEmailChangeRequest {
  email: string;
}

export interface PendingEmailChange {
  readonly requestId: string;
  readonly previousEmail: string;
  readonly requestedEmail: string;
  readonly status: EmailChangeStatus;
  readonly requestedAt: string;
  readonly expiresAt: string;
}

export interface RequestEmailChangeResponse {
  readonly change: PendingEmailChange;
}

export interface EmailChangeStatusResponse {
  readonly change: PendingEmailChange | null;
}

export interface ReconcileEmailChangeResponse {
  readonly email: string;
  readonly changed: boolean;
  readonly requiresSignIn: boolean;
}
