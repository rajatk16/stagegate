import { HttpStatus } from '@nestjs/common';

import { IdentityErrorCode } from '@stagegate/contracts';

export const IDENTITY_ERROR_MESSAGES: Readonly<Record<IdentityErrorCode, string>> = {
  [IdentityErrorCode.IDENTITY_CONFLICT]: 'This identity cannot be linked to the existing account.',
  [IdentityErrorCode.ACCOUNT_SUSPENDED]: 'Your StageGate account is suspended.',
  [IdentityErrorCode.ACCOUNT_DELETED]: 'This StageGate account is no longer available.',
  [IdentityErrorCode.ACCOUNT_INACTIVE]: 'Your StageGate account is not active.',
  [IdentityErrorCode.IDENTITY_ACTIVATION_FAILED]: 'Unable to activate your StageGate account.',
  [IdentityErrorCode.IDENTITY_ACTIVATION_UNAVAILABLE]:
    'Account activation is temporarily unavailable.',
};

export const DEFAULT_USER_DISPLAY_NAME = 'StageGate User';

export const IDENTITY_HTTP_STATUS: Readonly<Record<IdentityErrorCode, HttpStatus>> = {
  [IdentityErrorCode.IDENTITY_CONFLICT]: HttpStatus.CONFLICT,
  [IdentityErrorCode.ACCOUNT_SUSPENDED]: HttpStatus.FORBIDDEN,
  [IdentityErrorCode.ACCOUNT_DELETED]: HttpStatus.FORBIDDEN,
  [IdentityErrorCode.ACCOUNT_INACTIVE]: HttpStatus.FORBIDDEN,
  [IdentityErrorCode.IDENTITY_ACTIVATION_FAILED]: HttpStatus.INTERNAL_SERVER_ERROR,
  [IdentityErrorCode.IDENTITY_ACTIVATION_UNAVAILABLE]: HttpStatus.SERVICE_UNAVAILABLE,
};
