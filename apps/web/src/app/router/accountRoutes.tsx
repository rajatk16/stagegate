import { Navigate, type RouteObject } from 'react-router';

import { ACCOUNT_ROUTES, AccountSettingsLayout } from '@/features/account';

import { defineRouteMetadata } from './routeMetadata';

export const accountRoutes: RouteObject[] = [
  {
    id: 'account-settings',
    path: 'account',
    Component: AccountSettingsLayout,
    handle: defineRouteMetadata({
      title: 'Account settings',
      breadcrumb: 'Account settings',
    }),
    children: [
      {
        index: true,
        Component: () => <Navigate to={ACCOUNT_ROUTES.PROFILE} replace />,
      },
      {
        id: 'account-profile',
        path: 'profile',
        lazy: async () => {
          const { ProfilePage } = await import('@/features/profile/pages');
          return {
            Component: ProfilePage,
          };
        },
        handle: defineRouteMetadata({
          title: 'Profile',
          breadcrumb: 'Profile',
        }),
      },
      {
        id: 'account-preferences',
        path: 'preferences',
        lazy: async () => {
          const { PreferencesPage } = await import('@/features/profile/pages');

          return {
            Component: PreferencesPage,
          };
        },
        handle: defineRouteMetadata({
          title: 'Preferneces',
          breadcrumb: 'Preferences',
        }),
      },
      {
        id: 'account-security',
        path: 'security',
        lazy: async () => {
          const { AccountSecurityPage } = await import('@/features/account');

          return {
            Component: AccountSecurityPage,
          };
        },
        handle: defineRouteMetadata({
          title: 'Security',
          breadcrumb: 'Security',
        }),
      },
      {
        id: 'account-management',
        path: 'manage',
        lazy: async () => {
          const { AccountManagementPage } = await import('@/features/account');

          return {
            Component: AccountManagementPage,
          };
        },
        handle: defineRouteMetadata({
          title: 'Account management',
          breadcrumb: 'Account management',
        }),
      },
    ],
  },
  {
    path: 'security',
    Component: () => <Navigate to={ACCOUNT_ROUTES.SECURITY} replace />,
  },
  {
    path: 'profile',
    Component: () => <Navigate to={ACCOUNT_ROUTES.PROFILE} replace />,
  },
  {
    path: 'preferences',
    Component: () => <Navigate to={ACCOUNT_ROUTES.PREFERENCES} replace />,
  },
];
