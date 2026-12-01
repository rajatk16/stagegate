import { AuthenticationErrorCode } from '@stagegate/contracts';

const ERROR_MESSAGES: Readonly<Record<AuthenticationErrorCode, string>> = {
  [AuthenticationErrorCode.AUTHORIZATION_HEADER_MISSING]: 'Authentication is required.',
  [AuthenticationErrorCode.AUTHORIZATION_HEADER_INVALID]: 'The authorization header is invalid.',
  [AuthenticationErrorCode.INVALID_ID_TOKEN]: 'The authentication token is invalid.',
  [AuthenticationErrorCode.ID_TOKEN_EXPIRED]: 'The authentication token was expired.',
  [AuthenticationErrorCode.ID_TOKEN_REVOKED]: 'The authentication session is no longer valid.',
  [AuthenticationErrorCode.ACCOUNT_DISABLED]: 'The authentication account is disabled.',
  [AuthenticationErrorCode.ACCOUNT_NOT_FOUND]: 'The authentication account no longer exists.',
  [AuthenticationErrorCode.EMAIL_REQUIRED]: 'An email address is required.',
  [AuthenticationErrorCode.EMAIL_NOT_VERIFIED]: 'Verify your email addres to continue.',
  [AuthenticationErrorCode.INVALID_IDENTITY]: 'The authentication identity is invalid.',
  [AuthenticationErrorCode.IDENTITY_CONFLICT]:
    'The authentication identity has changed. Sign in again.',
  [AuthenticationErrorCode.UNSUPPORTED_AUTH_PROVIDER]:
    'This authentication method is not supported.',
  [AuthenticationErrorCode.AUTHENTICATION_UNAVAILABLE]:
    'Authentication is temporarily unavailable.',
};

export class AuthenticationError extends Error {
  constructor(
    public readonly code: AuthenticationErrorCode,
    options?: ErrorOptions,
  ) {
    super(ERROR_MESSAGES[code], options);

    this.name = 'AuthenticationError';
  }
}
