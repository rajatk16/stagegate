import type { UserId } from '../valueObjects/userId.vo';

export interface CreateUserProps {
  readonly email: string;
  readonly displayName: string;
  readonly avatarUrl?: string | null;
  readonly id?: UserId;
  readonly now?: Date;
}
