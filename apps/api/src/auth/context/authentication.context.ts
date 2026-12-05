import { REQUEST_AUTHENTICATION_CONTEXT } from '../constants';
import { AuthenticationMode } from '../enums';

import type { AuthenticatedRequest, RequestAuthenticationContext } from '../types';
import type { Request } from 'express';

export const getRequestAuthenticationContext = (
  request: Request,
): RequestAuthenticationContext | undefined =>
  (request as AuthenticatedRequest)[REQUEST_AUTHENTICATION_CONTEXT];

export const setRequestAuthenticationContext = (
  request: Request,
  context: RequestAuthenticationContext,
): void => {
  if (getRequestAuthenticationContext(request)) {
    throw new Error('Request authentication context is already initialized.');
  }

  const identity = Object.freeze({
    ...context.identity,
  });

  const immutableContext =
    context.mode === AuthenticationMode.AUTHENTICATED
      ? Object.freeze({
          mode: context.mode,
          identity,
          user: Object.freeze({
            ...context.user,
          }),
        })
      : Object.freeze({
          mode: context.mode,
          identity,
        });
  Object.defineProperty(request, REQUEST_AUTHENTICATION_CONTEXT, {
    value: immutableContext,
    enumerable: false,
    configurable: false,
    writable: false,
  });
};
