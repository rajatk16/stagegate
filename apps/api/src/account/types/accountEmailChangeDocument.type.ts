import type { Timestamp } from 'firebase-admin/firestore';

export interface AccountEmailChangeDocument {
  userId: string;
  firebaseUid: string;
  previousEmail: string;
  requestedEmail: string;
  createdAt: Timestamp;
  expiresAt: Timestamp;
}
