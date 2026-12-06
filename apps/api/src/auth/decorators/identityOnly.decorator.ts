import { SetMetadata } from '@nestjs/common';

import { AUTHENTICATION_MODE_KEY } from '../constants';
import { AuthenticationMode } from '../enums';

export const IdentityOnly = () =>
  SetMetadata(AUTHENTICATION_MODE_KEY, AuthenticationMode.IDENTITY_ONLY);
