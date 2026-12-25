import type { Timestamp } from 'firebase-admin/firestore';

export interface DeletedAuthIdentity {
  userId: string;
  deletionId: string;
  requestedAt: Timestamp;
  completedAt: Timestamp | null;
}
