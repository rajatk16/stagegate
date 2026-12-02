import { IdentityErrorCode, UserStatus } from '@stagegate/contracts';

import { IdentityError } from './identity.errors';

export const DEFAULT_USER_DISPLAY_NAME = 'StageGate User';

export const assertAccountCanActivate = (status: UserStatus): void => {
  switch (status) {
    case UserStatus.ACTIVE:
      return;
    case UserStatus.SUSPENDED:
      throw new IdentityError(IdentityErrorCode.ACCOUNT_SUSPENDED);
    case UserStatus.DELETED:
      throw new IdentityError(IdentityErrorCode.ACCOUNT_DELETED);
    case UserStatus.DEACTIVATED:
    default:
      throw new IdentityError(IdentityErrorCode.ACCOUNT_INACTIVE);
  }
};

export const resolveInitialDisplayName = (displayName: string | null): string => {
  if (typeof displayName !== 'string') {
    return DEFAULT_USER_DISPLAY_NAME;
  }

  const normalized = displayName.trim();

  if (
    normalized.length === 0 ||
    normalized.length > 100 ||
    // eslint-disable-next-line no-control-regex
    /[\u0000-\u001f\u007f]/u.test(normalized)
  ) {
    return DEFAULT_USER_DISPLAY_NAME;
  }

  return normalized;
};
