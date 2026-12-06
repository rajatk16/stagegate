import type { User } from '../entities';
import type { ProvisionUserInput } from '../types/provisionUserInput.type';
import type { ProvisionUserResult } from '../types/provisionUserResult.type';
import type { SaveUserInput } from '../types/saveUserInput.type';
import type { Email } from '../valueObjects/email.vo';
import type { UserId } from '../valueObjects/userId.vo';

export interface UserRepository {
  findById(id: UserId): Promise<User | null>;
  findByEmail(email: Email): Promise<User | null>;
  findByFirebaseUid(firebaseUid: string): Promise<User | null>;
  provision(input: ProvisionUserInput): Promise<ProvisionUserResult>;
  save(input: SaveUserInput): Promise<User>;
}
