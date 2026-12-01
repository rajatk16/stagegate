import { randomUUID } from "node:crypto";

import { InvalidUserIdError } from "../errors/user.error";

const UUID_V4_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export class UserId {
  private constructor(private readonly value: string) {}

  static generate(): UserId {
    return new UserId(randomUUID());
  }

  static from(value: string): UserId {
    if (typeof value !== 'string' || !UUID_V4_PATTERN.test(value)) {
      throw new InvalidUserIdError();
    }

    return new UserId(value.toLowerCase());
  }

  equals(other: UserId): boolean {
    return this.value === other.value;
  }

  toString(): string {
    return this.value;
  }
}
