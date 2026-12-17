import { Navigate } from 'react-router';

import { PageLoader } from '@/components/common';
import {
  OrganizerContentErrorBoundary,
  SpeakerContentErrorBoundary,
  RouteErrorBoundary,
} from '@/components/errors';
import { ProtectedRoute } from '@/features/auth';
import { RootLayout, AppLayout, AuthLayout, PublicLayout, SpeakerLayout } from '@/layouts';

import { authRoutes } from './authRoutes';
import { paths, routeSegments } from './paths';
import { defineRouteMetadata } from './routeMetadata';

import type { RouteObject } from 'react-router';

const AuthIndexRedirect = () =>
  Navigate({
    to: paths.auth.login,
    replace: true,
  });

const loadNotFoundPage = async () => {
  const { NotFoundPage } = await import('@/pages');
  return {
    Component: NotFoundPage,
  };
};

export const routes: RouteObject[] = [
  {
    id: 'root',
    Component: RootLayout,
    ErrorBoundary: RouteErrorBoundary,
    HydrateFallback: PageLoader,
    children: [
      {
        id: 'public',
        path: paths.home,
        Component: PublicLayout,
        ErrorBoundary: RouteErrorBoundary,
        handle: defineRouteMetadata({
          title: 'StageGate',
          breadcrumb: false,
        }),
        children: [
          {
            id: 'landing',
            index: true,
            lazy: async () => {
              const { LandingPage } = await import('@/features/landing');
              return {
                Component: LandingPage,
              };
            },
            handle: defineRouteMetadata({
              title: 'StageGate',
              breadcrumb: false,
            }),
          },
          {
            id: 'public-not-found',
            path: '*',
            lazy: loadNotFoundPage,
            handle: defineRouteMetadata({
              title: 'Page not found',
              breadcrumb: false,
            }),
          },
        ],
      },
      {
        id: 'auth',
        path: paths.auth.root,
        Component: AuthLayout,
        ErrorBoundary: RouteErrorBoundary,
        handle: defineRouteMetadata({
          title: 'Authentication',
          breadcrumb: false,
        }),
        children: [
          {
            id: 'auth-index',
            index: true,
            Component: AuthIndexRedirect,
          },
          ...authRoutes,
          {
            id: 'account-recovery',
            path: paths.auth.recover,
            handle: {
              title: 'Account Recovery',
              breadcrumb: false,
            },
            lazy: async () => {
              const { AccountRecoveryPage } = await import('@/features/account');
              return {
                Component: AccountRecoveryPage,
              };
            },
          },
          {
            id: 'auth-not-found',
            path: '*',
            lazy: loadNotFoundPage,
            handle: defineRouteMetadata({
              title: 'Page not found',
              breadcrumb: false,
            }),
          },
        ],
      },
      {
        id: 'authenticated',
        Component: ProtectedRoute,
        ErrorBoundary: RouteErrorBoundary,
        children: [
          {
            id: 'organizer',
            path: paths.app.root,
            Component: AppLayout,
            handle: defineRouteMetadata({
              title: 'Organizer',
              breadcrumb: 'Organizer',
            }),
            children: [
              {
                id: 'organizer-content',
                ErrorBoundary: OrganizerContentErrorBoundary,
                children: [
                  {
                    id: 'organizer-dashboard',
                    index: true,
                    lazy: async () => {
                      const { DashboardPage } = await import('@/features/dashboard');
                      return {
                        Component: DashboardPage,
                      };
                    },
                    handle: defineRouteMetadata({
                      title: 'Dashboard',
                      breadcrumb: 'Dashboard',
                    }),
                  },
                  {
                    id: 'account-security',
                    path: routeSegments.app.security,
                    lazy: async () => {
                      const { AccountSecurityPage } = await import('@/features/auth');
                      return {
                        Component: AccountSecurityPage,
                      };
                    },
                    handle: defineRouteMetadata({
                      title: 'Account Security',
                      breadcrumb: 'Account security',
                    }),
                  },
                  {
                    id: 'organizer-profile',
                    path: routeSegments.app.profile,
                    lazy: async () => {
                      const { ProfilePage } = await import('@/features/userSettings');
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
                    id: 'organizer-preferences',
                    path: routeSegments.app.preferences,
                    lazy: async () => {
                      const { PreferencesPage } = await import('@/features/userSettings');
                      return {
                        Component: PreferencesPage,
                      };
                    },
                    handle: defineRouteMetadata({
                      title: 'Preferences',
                      breadcrumb: 'Preferences',
                    }),
                  },
                  {
                    id: 'organizer-not-found',
                    path: '*',
                    lazy: loadNotFoundPage,
                    handle: defineRouteMetadata({
                      title: 'Page not found',
                      breadcrumb: 'Page not found',
                    }),
                  },
                ],
              },
            ],
          },
          {
            id: 'speaker',
            path: paths.speaker.root,
            Component: SpeakerLayout,
            handle: defineRouteMetadata({
              title: 'Speaker',
              breadcrumb: 'Speaker',
            }),
            children: [
              {
                id: 'speaker-content',
                ErrorBoundary: SpeakerContentErrorBoundary,
                children: [
                  {
                    id: 'speaker-dashboard',
                    index: true,
                    lazy: async () => {
                      const { SpeakerDashboardPage } = await import('@/features/speaker');
                      return {
                        Component: SpeakerDashboardPage,
                      };
                    },
                    handle: defineRouteMetadata({
                      title: 'Speaker dashboard',
                      breadcrumb: 'Dashboard',
                    }),
                  },
                  {
                    id: 'speaker-proposals',
                    path: routeSegments.speaker.proposals,
                    lazy: async () => {
                      const { SpeakerProposalsPage } = await import('@/features/speaker');
                      return {
                        Component: SpeakerProposalsPage,
                      };
                    },
                    handle: defineRouteMetadata({
                      title: 'My proposals',
                      breadcrumb: 'My proposals',
                    }),
                  },
                  {
                    id: 'speaker-not-found',
                    path: '*',
                    lazy: loadNotFoundPage,
                    handle: defineRouteMetadata({
                      title: 'Page not found',
                      breadcrumb: 'Page not found',
                    }),
                  },
                ],
              },
            ],
          },
        ],
      },
    ],
  },
];
