import { SessionErrorCode } from '@stagegate/contracts';

import {
  AUTH_CLOCK_SKEW_SECONDS,
  DEFAULT_RECENT_AUTH_MAX_AGE_SECONDS,
  MAX_RECENT_AUTH_MAX_AGE_SECONDS,
} from '../constants';
import { SessionError } from '../errors';

export const assertValidRecentAuthMaxAge = (maxAgeSeconds: number): void => {
  if (
    !Number.isSafeInteger(maxAgeSeconds) ||
    maxAgeSeconds <= 0 ||
    maxAgeSeconds > MAX_RECENT_AUTH_MAX_AGE_SECONDS
  ) {
    throw new RangeError('Invalid recent authentication maximum age.');
  }
};

export const assertRecentAuthentication = (
  authenticatedAt: number,
  maxAgeSeconds = DEFAULT_RECENT_AUTH_MAX_AGE_SECONDS,
  nowSeconds = Math.floor(Date.now() / 1000),
): void => {
  assertValidRecentAuthMaxAge(maxAgeSeconds);

  if (
    !Number.isSafeInteger(authenticatedAt) ||
    authenticatedAt <= 0 ||
    !Number.isSafeInteger(nowSeconds)
  ) {
    throw new SessionError(SessionErrorCode.RECENT_AUTHENTICATION_REQUIRED);
  }

  const ageSeconds = nowSeconds - authenticatedAt;

  if (ageSeconds < -AUTH_CLOCK_SKEW_SECONDS || ageSeconds > maxAgeSeconds) {
    throw new SessionError(SessionErrorCode.RECENT_AUTHENTICATION_REQUIRED);
  }
};
