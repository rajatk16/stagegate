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
}
