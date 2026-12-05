import { HttpStatus } from '@nestjs/common';

import { AuthenticationErrorCode, IdentityErrorCode, SessionErrorCode } from '@stagegate/contracts';

import type { SessionFailureCode } from '../types';

export const AUTHENTICATION_MODE_KEY = 'stagegate:auth:mode';
export const RECENT_AUTHENTICATION_KEY = 'stagegate:auth:recent';

export const SESSION_ERROR_MESSAGES: Readonly<Record<SessionFailureCode, string>> = {
  [SessionErrorCode.IDENTITY_NOT_ACTIVATED]: 'Activate your StageGate account to continue.',
  [SessionErrorCode.RECENT_AUTHENTICATION_REQUIRED]: 'Sign in again to continue.',
  [SessionErrorCode.SESSION_RESOLUTION_FAILED]: 'Unable to resolve your StageGate account.',
  [SessionErrorCode.SESSION_RESOLUTION_UNAVAILABLE]:
    'Account verification is temporarily unavailable.',
  [SessionErrorCode.SESSION_REVOCATION_FAILED]: 'Unable to revoke your sessions.',
  [SessionErrorCode.SESSION_REVOCATION_UNAVAILABLE]:
    'Session revocation is temporarily unavailable.',
  [IdentityErrorCode.IDENTITY_CONFLICT]: 'Your identity does not match the existing account.',
  [IdentityErrorCode.ACCOUNT_SUSPENDED]: 'Your StageGate account is suspended.',
  [IdentityErrorCode.ACCOUNT_DELETED]: 'This StageGate account is no longer available.',
  [IdentityErrorCode.ACCOUNT_INACTIVE]: 'Your StageGate account is not active.',
};

export const DEFAULT_RECENT_AUTH_MAX_AGE_SECONDS = 5 * 60;
export const MAX_RECENT_AUTH_MAX_AGE_SECONDS = 60 * 60;
export const AUTH_CLOCK_SKEW_SECONDS = 30;
export const REQUEST_AUTHENTICATION_CONTEXT: unique symbol = Symbol(
  'stagegate.request.authentication',
);

export const SESSION_REVOCATION_PROVIDER = Symbol('SESSION_REVOCATION_PROVIDER');
export const AUTHENTICATION_PROVIDER = Symbol('STAGEGATE_AUTHENTICATION_PROVIDER');

export const SESSION_HTTP_STATUS: Readonly<Record<SessionFailureCode, HttpStatus>> = {
  [SessionErrorCode.IDENTITY_NOT_ACTIVATED]: HttpStatus.FORBIDDEN,
  [SessionErrorCode.RECENT_AUTHENTICATION_REQUIRED]: HttpStatus.FORBIDDEN,
  [SessionErrorCode.SESSION_RESOLUTION_FAILED]: HttpStatus.INTERNAL_SERVER_ERROR,
  [SessionErrorCode.SESSION_RESOLUTION_UNAVAILABLE]: HttpStatus.SERVICE_UNAVAILABLE,
  [SessionErrorCode.SESSION_REVOCATION_FAILED]: HttpStatus.INTERNAL_SERVER_ERROR,
  [SessionErrorCode.SESSION_REVOCATION_UNAVAILABLE]: HttpStatus.SERVICE_UNAVAILABLE,
  [IdentityErrorCode.IDENTITY_CONFLICT]: HttpStatus.CONFLICT,
  [IdentityErrorCode.ACCOUNT_SUSPENDED]: HttpStatus.FORBIDDEN,
  [IdentityErrorCode.ACCOUNT_DELETED]: HttpStatus.FORBIDDEN,
  [IdentityErrorCode.ACCOUNT_INACTIVE]: HttpStatus.FORBIDDEN,
};

export const ERROR_MESSAGES: Readonly<Record<AuthenticationErrorCode, string>> = {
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

export const AUTHENTICATION_HTTP_STATUS: Readonly<Record<AuthenticationErrorCode, HttpStatus>> = {
  [AuthenticationErrorCode.AUTHORIZATION_HEADER_MISSING]: HttpStatus.UNAUTHORIZED,
  [AuthenticationErrorCode.AUTHORIZATION_HEADER_INVALID]: HttpStatus.UNAUTHORIZED,
  [AuthenticationErrorCode.INVALID_ID_TOKEN]: HttpStatus.UNAUTHORIZED,
  [AuthenticationErrorCode.ID_TOKEN_EXPIRED]: HttpStatus.UNAUTHORIZED,
  [AuthenticationErrorCode.ID_TOKEN_REVOKED]: HttpStatus.UNAUTHORIZED,
  [AuthenticationErrorCode.ACCOUNT_DISABLED]: HttpStatus.UNAUTHORIZED,
  [AuthenticationErrorCode.ACCOUNT_NOT_FOUND]: HttpStatus.UNAUTHORIZED,
  [AuthenticationErrorCode.EMAIL_REQUIRED]: HttpStatus.FORBIDDEN,
  [AuthenticationErrorCode.EMAIL_NOT_VERIFIED]: HttpStatus.FORBIDDEN,
  [AuthenticationErrorCode.INVALID_IDENTITY]: HttpStatus.UNAUTHORIZED,
  [AuthenticationErrorCode.IDENTITY_CONFLICT]: HttpStatus.UNAUTHORIZED,
  [AuthenticationErrorCode.UNSUPPORTED_AUTH_PROVIDER]: HttpStatus.FORBIDDEN,
  [AuthenticationErrorCode.AUTHENTICATION_UNAVAILABLE]: HttpStatus.SERVICE_UNAVAILABLE,
};

export const FIREBASE_AUTH_ERROR_MAP: Readonly<Partial<Record<string, AuthenticationErrorCode>>> = {
  'auth/invalid-id-token': AuthenticationErrorCode.INVALID_ID_TOKEN,
  'auth/argument-error': AuthenticationErrorCode.INVALID_ID_TOKEN,
  'auth/id-token-expired': AuthenticationErrorCode.ID_TOKEN_EXPIRED,
  'auth/id-token-revoked': AuthenticationErrorCode.ID_TOKEN_REVOKED,
  'auth/user-disabled': AuthenticationErrorCode.ACCOUNT_DISABLED,
  'auth/user-not-found': AuthenticationErrorCode.ACCOUNT_NOT_FOUND,
  'auth/invalid-uid': AuthenticationErrorCode.INVALID_IDENTITY,
  'auth/tenant-id-mismatch': AuthenticationErrorCode.INVALID_IDENTITY,
  'auth/invalid-tenant-id': AuthenticationErrorCode.INVALID_IDENTITY,
  'auth/internal-error': AuthenticationErrorCode.AUTHENTICATION_UNAVAILABLE,
  'auth/network-request-failed': AuthenticationErrorCode.AUTHENTICATION_UNAVAILABLE,
  'auth/too-many-requests': AuthenticationErrorCode.AUTHENTICATION_UNAVAILABLE,
  'auth/quota-exceeded': AuthenticationErrorCode.AUTHENTICATION_UNAVAILABLE,
  'auth/insufficient-permission': AuthenticationErrorCode.AUTHENTICATION_UNAVAILABLE,
  'auth/invalid-credential': AuthenticationErrorCode.AUTHENTICATION_UNAVAILABLE,
  'auth/project-not-found': AuthenticationErrorCode.AUTHENTICATION_UNAVAILABLE,
};

export const MAX_ID_TOKEN_LENGTH = 16_384;
export const MAX_AUTHORIZATION_HEADER_LENGTH = MAX_ID_TOKEN_LENGTH + 32;
export const JWT_PATTERN = /^[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]*$/;
