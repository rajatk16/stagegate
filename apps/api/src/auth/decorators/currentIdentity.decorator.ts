import { createParamDecorator, InternalServerErrorException } from '@nestjs/common';

import { getRequestAuthenticationContext } from '../context';

import type { VerifiedFirebaseIdentity } from '../types';
import type { ExecutionContext } from '@nestjs/common';
import type { Request } from 'express';

export const CurrentIdentity = createParamDecorator(
  (_data: unknown, context: ExecutionContext): VerifiedFirebaseIdentity => {
    const request = context.switchToHttp().getRequest<Request>();

    const authentication = getRequestAuthenticationContext(request);

    if (!authentication) {
      throw new InternalServerErrorException('Request authentication context is unavailable.');
    }

    return authentication.identity;
  },
);
