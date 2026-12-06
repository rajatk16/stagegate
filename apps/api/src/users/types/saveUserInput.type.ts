import type { User } from '../entities';

export interface SaveUserInput {
  readonly user: User;
  readonly expectedVersion: number;
}
