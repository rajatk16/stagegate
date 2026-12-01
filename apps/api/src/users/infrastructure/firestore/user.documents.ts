import type { UserStatus } from '@stagegate/contracts';
import type { Timestamp } from 'firebase-admin/firestore';

export interface UserDocument {
  readonly id: string;
  readonly email: string;
  readonly displayName: string;
  readonly avatarUrl: string | null;
  readonly status: UserStatus;
  readonly createdAt: Timestamp;
  readonly updatedAt: Timestamp;
  readonly version: number;
}

export interface AuthUserDocument {
  readonly firebaseUid: string;
  readonly userId: string;
  readonly createdAt: Timestamp;
}

export interface UserEmailDocument {
  readonly userId: string;
  readonly createdAt: Timestamp;
}
