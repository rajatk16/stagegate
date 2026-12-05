import type { Timestamp } from 'firebase-admin/firestore';

export interface AuthUserDocument {
  readonly firebaseUid: string;
  readonly userId: string;
  readonly createdAt: Timestamp;
}
