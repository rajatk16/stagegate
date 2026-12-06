import type { Timestamp } from 'firebase-admin/firestore';

export interface UserEmailDocument {
  readonly userId: string;
  readonly createdAt: Timestamp;
}
