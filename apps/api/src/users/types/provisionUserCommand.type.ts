export interface ProvisionUserCommand {
  readonly firebaseUid: string;
  readonly email: string;
  readonly displayName: string;
  readonly avatarUrl?: string | null;
}
