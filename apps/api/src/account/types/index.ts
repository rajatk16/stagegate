import type {
  AccountDeletionJobStatus,
  AccountSessionRevocationStatus,
  EmailChangeStatus,
  UserStatus,
} from '@stagegate/contracts';
import type { Timestamp } from 'firebase-admin/firestore';

export interface AccountDocument {
  id: string;
  email: string;
  displayName: string;
  avatarUrl: string | null;
  avatarObjectPath?: string | null;
  status: UserStatus;
  version: number;
  createdAt: Timestamp;
  updatedAt: Timestamp;
  deactivatedAt?: Timestamp | null;
  reactivatedAt?: Timestamp | null;
  deletedAt?: Timestamp | null;
  sessionRevocationJobId?: string | null;
  sessionValidAfter?: number | null;
}

export interface AccountIdentity {
  uid: string;
  email: string;
  authenticatedAt: number;
}

export interface AccountSessionRevocationJob {
  userId: string;
  firebaseUid: string;
  status: AccountSessionRevocationStatus;
  attempts: number;
  leaseOwner: string | null;
  leaseExpiresAt: Timestamp | null;
  nextAttemptAt: Timestamp;
  createdAt: Timestamp;
  updatedAt: Timestamp;
  completedAt: Timestamp | null;
  failureCode: string | null;
  /** Immutable cutoff used by every retry, including attempts finishing after lease expiry. */
  revokeBefore?: number;
}

export interface ClaimedSessionRevocationJob {
  id: string;
  owner: string;
  job: AccountSessionRevocationJob;
}

export interface AccountDeletionJob {
  userId: string;
  firebaseUid: string;
  status: AccountDeletionJobStatus;
  attempts: number;
  leaseOwner: string | null;
  leaseExpiresAt: Timestamp | null;
  nextAttemptAt: Timestamp;
  createdAt: Timestamp;
  updatedAt: Timestamp;
  completedAt: Timestamp | null;
}

export interface AccountEmailChangeDocument {
  userId: string;
  firebaseUid: string;
  previousEmail: string;
  requestedEmail: string;
  createdAt: Timestamp;
  expiresAt: Timestamp;
}

export interface EmailChangeDocument {
  requestId: string;
  userId: string;
  firebaseUid: string;
  previousEmail: string;
  requestedEmail: string;
  status: EmailChangeStatus;
  requestedAt: Timestamp;
  expiresAt: Timestamp;
  completedAt: Timestamp | null;
}

export interface EmailReservationDocument {
  requestId: string;
  userId: string;
  firebaseUid: string;
  createdAt: Timestamp;
}
