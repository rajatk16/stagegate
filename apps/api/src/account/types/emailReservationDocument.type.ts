import type { Timestamp } from 'firebase-admin/firestore';

export interface EmailReservationDocument {
  requestId: string;
  userId: string;
  firebaseUid: string;
  createdAt: Timestamp;
}
