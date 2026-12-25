import type { Timestamp } from 'firebase-admin/firestore';

export interface DeletedUser {
  deletionId: string;
  requestedAt: Timestamp;
  completedAt: Timestamp | null;
}
