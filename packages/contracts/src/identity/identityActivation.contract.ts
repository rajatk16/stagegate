import type { UserStatus } from '../users/userStatus.js';

export interface ActivatedUser {
  readonly userId: string;
  readonly email: string;
  readonly displayName: string;
  readonly avatarUrl: string | null;
  readonly status: UserStatus;
}

export interface IdentityActivationResponse {
  readonly user: ActivatedUser;
  readonly created: boolean;
}
