export interface UserProfile {
  readonly userId: string;
  readonly email: string;
  readonly displayName: string;
  readonly avatarUrl: string | null;
  readonly version: number;
  readonly createdAt: string;
  readonly updatedAt: string;
}

export interface UpdateUserProfileRequest {
  displayName: string;
  expectedVersion: number;
}
