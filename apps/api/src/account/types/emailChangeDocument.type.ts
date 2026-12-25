import type { EmailChangeStatus } from '@stagegate/contracts';
import type { Timestamp } from 'firebase-admin/firestore';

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
