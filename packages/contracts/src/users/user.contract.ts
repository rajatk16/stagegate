import type { UserStatus } from './userStatus.js';

export interface UserDto {
  readonly id: string;
  readonly email: string;
  readonly displayName: string;
  readonly avatarUrl: string | null;
  readonly status: UserStatus;
  readonly createdAt: string;
  readonly updatedAt: string;
}

export interface UserSummaryDto {
  readonly id: string;
  readonly displayName: string;
  readonly avatarUrl: string | null;
}
