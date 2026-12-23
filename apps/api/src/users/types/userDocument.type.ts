import type { UserStatus } from '@stagegate/contracts';
import type { Timestamp } from 'firebase-admin/firestore';

export interface UserDocument {
  readonly id: string;
  readonly email: string;
  readonly displayName: string;
  readonly avatarUrl: string | null;
  readonly avatarObjectPath?: string | null;
  readonly status: UserStatus;
  readonly createdAt: Timestamp;
  readonly updatedAt: Timestamp;
  readonly version: number;
  readonly deactivatedAt?: Timestamp | null;
  readonly reactivatedAt?: Timestamp | null;
  readonly sessionRevocationJobId?: string | null;
  readonly sessionValidAfter?: number | null;
  readonly deletedAt?: Timestamp | null;
}
