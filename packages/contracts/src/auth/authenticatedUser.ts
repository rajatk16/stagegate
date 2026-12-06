import type { UserStatus } from '../users/userStatus.js';

export interface AuthenticatedUser {
  readonly userId: string;
  readonly email: string;
  readonly displayName: string;
  readonly avatarUrl: string | null;
  readonly status: UserStatus.ACTIVE;
}
