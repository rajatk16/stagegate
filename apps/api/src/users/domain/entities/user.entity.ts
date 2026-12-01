import { UserStatus } from "@stagegate/contracts";

import { InvalidAvatarUrlError, InvalidDisplayNameError, InvalidUserStateError, InvalidUserStatusTransitionError } from "../errors/user.error";
import { Email } from "../valueObjects/email.vo";
import { UserId } from "../valueObjects/userId.vo";


export interface CreateUserProps {
  readonly email: string;
  readonly displayName: string;
  readonly avatarUrl?: string | null;
  readonly id?: UserId;
  readonly now?: Date;
}

export interface UserSnapshot {
  readonly id: string;
  readonly email: string;
  readonly displayName: string;
  readonly avatarUrl: string | null;
  readonly status: UserStatus;
  readonly createdAt: Date;
  readonly updatedAt: Date;
  readonly version: number;
}

export interface UpdateUserProfileProps {
  readonly displayName?: string;
  readonly avatarUrl?: string | null;
}

const STATUS_TRANSITIONS: Readonly<Record<UserStatus, readonly UserStatus[]>> = {
  [UserStatus.ACTIVE]: [
    UserStatus.SUSPENDED,
    UserStatus.DEACTIVATED,
    UserStatus.DELETED,
  ],
  [UserStatus.SUSPENDED]: [
    UserStatus.ACTIVE,
    UserStatus.DELETED,
  ],
  [UserStatus.DEACTIVATED]: [
    UserStatus.ACTIVE,
    UserStatus.DELETED,
  ],
  [UserStatus.DELETED]: [],
}

const hasControlCharacter = (value: string): boolean =>
  Array.from(value).some((character) => {
    const codePoint = character.codePointAt(0);

    return codePoint !== undefined && (codePoint <= 0x1f || codePoint === 0x7f);
  });

export class User {
  private constructor(
    private readonly state: UserSnapshot
  ) {}

  static create(props: CreateUserProps): User {
    const now = props.now ?? new Date();

    return User.restore({
      id: (props.id ?? UserId.generate()).toString(),
      email: Email.from(props.email).toString(),
      displayName: props.displayName,
      avatarUrl: props.avatarUrl ?? null,
      status: UserStatus.ACTIVE,
      createdAt: now,
      updatedAt: now,
      version: 1,
    });
  }

  static restore(snapshot: UserSnapshot): User {
    const id = UserId.from(snapshot.id);
    const email = Email.from(snapshot.email);

    const displayName = User.validateDisplayName(snapshot.displayName);

    const avatarUrl = User.validateAvatarUrl(snapshot.avatarUrl);

    User.validateState(snapshot);

    return new User({
      id: id.toString(),
      email: email.toString(),
      displayName,
      avatarUrl,
      status: snapshot.status,
      createdAt: new Date(snapshot.createdAt.getTime()),
      updatedAt: new Date(snapshot.updatedAt.getTime()),
      version: snapshot.version
    });
  }

  get id(): UserId {
    return UserId.from(this.state.id);
  }

  get email(): Email {
    return Email.from(this.state.email);
  }

  get displayName(): string {
    return this.state.displayName;
  }

  get avatarUrl(): string | null {
    return this.state.avatarUrl;
  }

  get status(): UserStatus {
    return this.state.status;
  }

  get version(): number {
    return this.state.version;
  }

  get isActive(): boolean {
    return this.state.status === UserStatus.ACTIVE;
  }

  get isDeleted(): boolean {
    return this.state.status === UserStatus.DELETED;
  }

  updateProfile(
    props: UpdateUserProfileProps,
    now = new Date(),
  ): User {
    if (!this.isActive) {
      throw new InvalidUserStateError();
    }

    const displayName =
      props.displayName === undefined
        ? this.state.displayName
        : User.validateDisplayName(props.displayName);

    const avatarUrl =
      props.avatarUrl === undefined
        ? this.state.avatarUrl
        : User.validateAvatarUrl(props.avatarUrl);

    if (
      displayName === this.state.displayName &&
      avatarUrl === this.state.avatarUrl
    ) {
      return this;
    }

    return this.withChanges(
      {
        displayName,
        avatarUrl,
      },
      now,
    );
  }

  changeStatus(
    status: UserStatus,
    now = new Date(),
  ): User {
    if (status === this.state.status) {
      return this;
    }

    if (
      !STATUS_TRANSITIONS[this.state.status].includes(status)
    ) {
      throw new InvalidUserStatusTransitionError(
        this.state.status,
        status,
      );
    }

    return this.withChanges({ status }, now);
  }

  toSnapshot(): UserSnapshot {
    return {
      ...this.state,
      createdAt: new Date(
        this.state.createdAt.getTime(),
      ),
      updatedAt: new Date(
        this.state.updatedAt.getTime(),
      ),
    };
  }

  private withChanges(
    changes: Partial<
      Pick<
        UserSnapshot,
        'displayName' | 'avatarUrl' | 'status'
      >
    >,
    now: Date,
  ): User {
    if (
      !(now instanceof Date) ||
      !Number.isFinite(now.getTime())
    ) {
      throw new InvalidUserStateError();
    }

    const updatedAt = new Date(
      Math.max(
        now.getTime(),
        this.state.updatedAt.getTime(),
      ),
    );

    return User.restore({
      ...this.state,
      ...changes,
      updatedAt,
      version: this.state.version + 1,
    });
  }

  private static validateDisplayName(
    value: string,
  ): string {
    if (typeof value !== 'string') {
      throw new InvalidDisplayNameError();
    }

    const normalized = value.trim();

    if (
      normalized.length === 0 ||
      Array.from(normalized).length > 100 ||
      hasControlCharacter(normalized)
    ) {
      throw new InvalidDisplayNameError();
    }

    return normalized;
  }

  private static validateAvatarUrl(
    value: string | null,
  ): string | null {
    if (value === null) {
      return null;
    }

    if (
      typeof value !== 'string' ||
      value.length > 2048
    ) {
      throw new InvalidAvatarUrlError();
    }

    try {
      const url = new URL(value);

      if (
        url.protocol !== 'https:' ||
        !url.hostname ||
        url.username ||
        url.password
      ) {
        throw new InvalidAvatarUrlError();
      }

      return url.toString();
    } catch {
      throw new InvalidAvatarUrlError();
    }
  }

  private static validateState(
    snapshot: UserSnapshot,
  ): void {
    if (
      !Object.values(UserStatus).includes(snapshot.status)
    ) {
      throw new InvalidUserStateError();
    }

    if (
      !Number.isSafeInteger(snapshot.version) ||
      snapshot.version < 1
    ) {
      throw new InvalidUserStateError();
    }

    if (
      !(snapshot.createdAt instanceof Date) ||
      !(snapshot.updatedAt instanceof Date) ||
      !Number.isFinite(snapshot.createdAt.getTime()) ||
      !Number.isFinite(snapshot.updatedAt.getTime()) ||
      snapshot.updatedAt.getTime() <
        snapshot.createdAt.getTime()
    ) {
      throw new InvalidUserStateError();
    }
  }
}
