export enum UserErrorCode {
  INVALID_USER_ID = 'INVALID_USER_ID',
  INVALID_EMAIL = 'INVALID_EMAIL',
  INVALID_DISPLAY_NAME = 'INVALID_DISPLAY_NAME',
  INVALID_AVATAR_URL = 'INVALID_AVATAR_URL',
  INVALID_USER_STATE = 'INVALID_USER_STATE',
  INVALID_STATUS_TRANSITION = 'INVALID_STATUS_TRANSITION',
  INVALID_AUTH_IDENTITY = 'INVALID_AUTH_IDENTITY',
  USER_NOT_FOUND = 'USER_NOT_FOUND',
  USER_ALREADY_EXISTS = 'USER_ALREADY_EXISTS',
  EMAIL_ALREADY_IN_USE = 'EMAIL_ALREADY_IN_USE',
  IDENTITY_CONFLICT = 'IDENTITY_CONFLICT',
  CONCURRENT_MODIFICATION = 'CONCURRENT_MODIFICATION',
  DATA_INTEGRITY_VIOLATION = 'DATA_INTEGRITY_VIOLATION',
  PERSISTENCE_FAILURE = 'PERSISTENCE_FAILURE',
}

export class UserDomainError extends Error {
  constructor(
    public readonly code: UserErrorCode,
    message: string,
    options?: ErrorOptions
  ) {
    super(message, options);

    this.name = new.target.name;
  }
}

export class InvalidUserIdError extends UserDomainError {
  constructor() {
    super(
      UserErrorCode.INVALID_USER_ID,
      'The supplied user identifier is invalid.'
    );
  }
}

export class InvalidEmailError extends UserDomainError {
  constructor() {
    super(UserErrorCode.INVALID_EMAIL, 'The supplied email address is invalid.');
  }
}

export class InvalidDisplayNameError extends UserDomainError {
  constructor() {
    super(
      UserErrorCode.INVALID_DISPLAY_NAME,
      'Display name must contain between 1 and 100 characters.',
    );
  }
}

export class InvalidAvatarUrlError extends UserDomainError {
  constructor() {
    super(
      UserErrorCode.INVALID_AVATAR_URL,
      'Avatar URL must be a valid HTTPS URL.',
    );
  }
}

export class InvalidUserStateError extends UserDomainError {
  constructor() {
    super(
      UserErrorCode.INVALID_USER_STATE,
      'The supplied user state is invalid.',
    );
  }
}

export class InvalidUserStatusTransitionError extends UserDomainError {
  constructor(from: string, to: string) {
    super(
      UserErrorCode.INVALID_STATUS_TRANSITION,
      `User status cannot transition from ${from} to ${to}.`,
    );
  }
}

export class InvalidAuthIdentityError extends UserDomainError {
  constructor() {
    super(
      UserErrorCode.INVALID_AUTH_IDENTITY,
      'The supplied authentication identity is invalid.',
    );
  }
}

export class UserNotFoundError extends UserDomainError {
  constructor() {
    super(
      UserErrorCode.USER_NOT_FOUND,
      'The requested user does not exist.',
    );
  }
}

export class UserAlreadyExistsError extends UserDomainError {
  constructor() {
    super(
      UserErrorCode.USER_ALREADY_EXISTS,
      'The user already exists.',
    );
  }
}

export class EmailAlreadyInUseError extends UserDomainError {
  constructor() {
    super(
      UserErrorCode.EMAIL_ALREADY_IN_USE,
      'The email address is already associated with a user.',
    );
  }
}

export class IdentityConflictError extends UserDomainError {
  constructor() {
    super(
      UserErrorCode.IDENTITY_CONFLICT,
      'The authentication identity conflicts with an existing user.',
    );
  }
}

export class ConcurrentUserModificationError
  extends UserDomainError {
  constructor() {
    super(
      UserErrorCode.CONCURRENT_MODIFICATION,
      'The user was modified by another operation.',
    );
  }
}

export class UserDataIntegrityError extends UserDomainError {
  constructor(options?: ErrorOptions) {
    super(
      UserErrorCode.DATA_INTEGRITY_VIOLATION,
      'An inconsistent user persistence state was detected.',
      options,
    );
  }
}

export class UserPersistenceError extends UserDomainError {
  constructor(options?: ErrorOptions) {
    super(
      UserErrorCode.PERSISTENCE_FAILURE,
      'The user persistence operation failed.',
      options,
    );
  }
}
