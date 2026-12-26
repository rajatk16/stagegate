import type { User } from 'firebase/auth';

export interface AccountOperationSession {
  readonly principal: User;
  readonly uid: string;
  readonly generation: number;
}
