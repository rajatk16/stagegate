import { defineRouteMetadata } from './routeMetadata';

import type { RouteObject } from 'react-router';

const AUTH_ROUTE_TITLES: Record<string, string> = {
  login: 'Sign in',
  register: 'Create account',
  'forgot-password': 'Forgot password',
  'reset-password': 'Reset password',
  'verify-email': 'Verify email',
  action: 'Account verification',
  status: 'Account status',
  'recover-account': 'Reactivate account',
  'recover-email': 'Recover account email',
  'deletion-status': 'Account deletion status',
  'account-deleted': 'Account deletion',
};

const isRouteHandleObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

export const withAuthRouteMetadata = (routes: RouteObject[]): RouteObject[] =>
  routes.map((route) => {
    const path = route.path?.replace(/^\/+|\/+$/g, '').replace(/^auth\//, '');
    const title = path ? AUTH_ROUTE_TITLES[path] : undefined;
    const routeHandle: unknown = route.handle;
    const handle = title
      ? {
          ...(isRouteHandleObject(routeHandle) ? routeHandle : {}),
          ...defineRouteMetadata({
            title,
            breadcrumb: false,
          }),
        }
      : routeHandle;

    if (route.index) {
      return {
        ...route,
        handle,
      };
    }

    return {
      ...route,
      handle,
      ...(route.children ? { children: withAuthRouteMetadata(route.children) } : {}),
    };
  });
