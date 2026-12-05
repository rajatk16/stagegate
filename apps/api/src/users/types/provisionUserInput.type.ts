import type { User } from '../entities';

export interface ProvisionUserInput {
  readonly firebaseUid: string;
  readonly user: User;
}
