import type { User } from '../entities';

export interface ProvisionUserResult {
  readonly user: User;
  readonly created: boolean;
}
