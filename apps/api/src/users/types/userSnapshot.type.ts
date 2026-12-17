import type { UserStatus } from '@stagegate/contracts';

export interface UserSnapshot {
  readonly id: string;
  readonly email: string;
  readonly displayName: string;
  readonly avatarUrl: string | null;
  readonly avatarObjectPath: string | null;
  readonly status: UserStatus;
  readonly createdAt: Date;
  readonly updatedAt: Date;
  readonly version: number;
  readonly deactivatedAt: Date | null;
  readonly reactivatedAt: Date | null;
  readonly sessionRevocationJobId: string | null;
  readonly sessionValidAfter: number | null;
  readonly deletedAt: Date | null;
}
