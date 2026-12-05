import type { REQUEST_AUTHENTICATION_CONTEXT } from '../constants';
import type { RequestAuthenticationContext } from './requestAuthenticationContext.type';
import type { Request } from 'express';

export type AuthenticatedRequest = Request & {
  readonly [REQUEST_AUTHENTICATION_CONTEXT]?: RequestAuthenticationContext;
};
