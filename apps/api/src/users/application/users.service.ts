import { Inject, Injectable } from "@nestjs/common";

import { User } from "../domain/entities/user.entity";
import { UserNotFoundError } from "../domain/errors/user.error";
import { ProvisionUserResult, type UserRepository } from "../domain/repositories/user.repository";
import { Email } from "../domain/valueObjects/email.vo";
import { UserId } from "../domain/valueObjects/userId.vo";
import { USER_REPOSITORY } from "../users.tokens";

export interface ProvisionUserCommand {
  readonly firebaseUid: string;
  readonly email: string;
  readonly displayName: string;
  readonly avatarUrl?: string | null;
}

@Injectable()
export class UsersService {
  constructor(@Inject(USER_REPOSITORY) private readonly repository: UserRepository) {}

  async findById(userId: string): Promise<User | null> {
    return this.repository.findById(UserId.from(userId));
  }

  async getById(userId: string): Promise<User> {
    const user = await this.findById(userId);

    if (!user) {
      throw new UserNotFoundError();
    }

    return user;
  }

  async findByEmail(
    email: string
  ): Promise<User | null> {
    return this.repository.findByEmail(Email.from(email))
  }

  async findByFirebaseUid(
    firebaseUid: string
  ): Promise<User | null> {
    return this.repository.findByFirebaseUid(firebaseUid)
  }

  async provisionFromVerifiedIdentity(
    command: ProvisionUserCommand
  ): Promise<ProvisionUserResult> {
    const user = User.create({
      email: command.email,
      displayName: command.displayName,
      avatarUrl: command.avatarUrl ?? null
    });

    return this.repository.provision({
      firebaseUid: command.firebaseUid,
      user
    });
  }
}
