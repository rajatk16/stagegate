import { SetMetadata } from '@nestjs/common';

import { DEFAULT_RECENT_AUTH_MAX_AGE_SECONDS, RECENT_AUTHENTICATION_KEY } from '../constants';
import { assertValidRecentAuthMaxAge } from '../policies';

export const RequireRecentAuthentication = (
  maxAgeSeconds = DEFAULT_RECENT_AUTH_MAX_AGE_SECONDS,
) => {
  assertValidRecentAuthMaxAge(maxAgeSeconds);

  return SetMetadata(RECENT_AUTHENTICATION_KEY, maxAgeSeconds);
};
