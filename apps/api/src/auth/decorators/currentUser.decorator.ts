import {
  createParamDecorator,
  type ExecutionContext,
  InternalServerErrorException,
} from '@nestjs/common';

import { getRequestAuthenticationContext } from '../context';
import { AuthenticationMode } from '../enums';

import type { AuthenticatedUser } from '@stagegate/contracts';
import type { Request } from 'express';

export const CurrentUser = createParamDecorator(
  (_data: unknown, context: ExecutionContext): AuthenticatedUser => {
    const request = context.switchToHttp().getRequest<Request>();

    const authentication = getRequestAuthenticationContext(request);

    if (!authentication || authentication.mode !== AuthenticationMode.AUTHENTICATED) {
      throw new InternalServerErrorException('Authenticated user context is unavailable.');
    }

    return authentication.user;
  },
);
