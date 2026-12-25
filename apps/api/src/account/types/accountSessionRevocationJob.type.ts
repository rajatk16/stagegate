import type { AccountSessionRevocationStatus } from '@stagegate/contracts';
import type { Timestamp } from 'firebase-admin/firestore';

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
  revokeBefore?: number;
}
