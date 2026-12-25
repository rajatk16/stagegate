import type { Timestamp } from 'firebase-admin/firestore';

export interface DeletionLease {
  workerId: string;
  token: string;
  expiresAt: Timestamp;
}
