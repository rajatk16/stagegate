import type { User } from 'firebase/auth';

export interface AccountOperationSession {
  readonly user: User;
  readonly generation: number;
}
