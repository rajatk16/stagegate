import type { DeletionLease } from './deletionLease.type';
import type { AccountDeletionStage, AccountDeletionStatus } from '@stagegate/contracts';
import type { Timestamp } from 'firebase-admin/firestore';

export interface AccountDeletionJob {
  deletionId: string;
  userId: string;
  firebaseUid: string | null;
  firebaseUidKey: string;
  status: AccountDeletionStatus;
  stage: AccountDeletionStage;
  attempts: number;
  requestedAt: Timestamp;
  updatedAt: Timestamp;
  nextAttemptAt: Timestamp;
  completedAt: Timestamp | null;
  lease: DeletionLease | null;
  lastErrorCode: string | null;
}
