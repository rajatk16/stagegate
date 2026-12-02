import { IdentityErrorCode } from '@stagegate/contracts';

const IDENTITY_ERROR_MESSAGES: Readonly<Record<IdentityErrorCode, string>> = {
  [IdentityErrorCode.IDENTITY_CONFLICT]: 'This identity cannot be linked to the existing account.',
  [IdentityErrorCode.ACCOUNT_SUSPENDED]: 'Your StageGate account is suspended.',
  [IdentityErrorCode.ACCOUNT_DELETED]: 'This StageGate account is no longer available.',
  [IdentityErrorCode.ACCOUNT_INACTIVE]: 'Your StageGate account is not active.',
  [IdentityErrorCode.IDENTITY_ACTIVATION_FAILED]: 'Unable to activate your StageGate account.',
  [IdentityErrorCode.IDENTITY_ACTIVATION_UNAVAILABLE]:
    'Account activation is temporarily unavailable.',
};

export class IdentityError extends Error {
  constructor(public readonly code: IdentityErrorCode) {
    super(IDENTITY_ERROR_MESSAGES[code]);

    this.name = 'IdentityError';
  }
}
