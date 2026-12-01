import type { User } from "../entities/user.entity";
import type { Email } from "../valueObjects/email.vo";
import type { UserId } from "../valueObjects/userId.vo";


export interface ProvisionUserInput {
  readonly firebaseUid: string;
  readonly user: User;
}

export interface ProvisionUserResult {
  readonly user: User;
  readonly created: boolean;
}

export interface SaveUserInput {
  readonly user: User;
  readonly expectedVersion: number;
}

export interface UserRepository {
  findById(id: UserId): Promise<User | null>;
  findByEmail(email: Email): Promise<User | null>;
  findByFirebaseUid(firebaseUid: string): Promise<User | null>;
  provision(input: ProvisionUserInput): Promise<ProvisionUserResult>;
  save(input: SaveUserInput): Promise<User>;
}


