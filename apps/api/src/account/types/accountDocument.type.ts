import type { UserStatus } from '@stagegate/contracts';
import type { Timestamp } from 'firebase-admin/firestore';

export interface AccountDocument {
  id: string;
  email: string;
  displayName: string;
  avatarUrl: string | null;
  avatarObjectPath?: string | null;
  status: UserStatus;
  version: number;
  createdAt: Timestamp;
  updatedAt: Timestamp;
  deactivatedAt?: Timestamp | null;
  reactivatedAt?: Timestamp | null;
  deletedAt?: Timestamp | null;
  sessionRevocationJobId?: string | null;
  sessionValidAfter?: number | null;
}
