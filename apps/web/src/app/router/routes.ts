import { Navigate, type RouteObject } from 'react-router';

import { PageLoader } from '@/components/common/PageLoader';
import { RouteErrorBoundary } from '@/components/errors/RouteErrorBoundary';
import { AUTH_ROUTES, ProtectedRoute } from '@/features/auth';
import { AppLayout, AuthLayout, PublicLayout, SpeakerLayout } from '@/layouts';

import { authRoutes } from './authRoutes';
import { paths } from './paths';

const AuthIndexRedirect = () =>
  Navigate({
    to: AUTH_ROUTES.LOGIN,
    replace: true,
  });

export const routes: RouteObject[] = [
  {
    path: paths.home,
    Component: PublicLayout,
    ErrorBoundary: RouteErrorBoundary,
    HydrateFallback: PageLoader,
    children: [
      {
        index: true,
        lazy: async () => {
          const { LandingPage } = await import('@/features/landing');
          return { Component: LandingPage };
        },
      },
      {
        path: 'unauthorized',
        lazy: async () => {
          const { UnauthorizedPage } = await import('@/pages');
          return { Component: UnauthorizedPage };
        },
      },
      {
        path: '*',
        lazy: async () => {
          const { NotFoundPage } = await import('@/pages');
          return { Component: NotFoundPage };
        },
      },
    ],
  },
  {
    path: '/auth',
    Component: AuthLayout,
    ErrorBoundary: RouteErrorBoundary,
    HydrateFallback: PageLoader,
    children: [
      {
        index: true,
        Component: AuthIndexRedirect,
      },
      ...authRoutes,
    ],
  },

  {
    Component: ProtectedRoute,
    ErrorBoundary: RouteErrorBoundary,
    HydrateFallback: PageLoader,
    children: [
      {
        path: '/app',
        Component: AppLayout,
        children: [
          {
            index: true,
            lazy: async () => {
              const { DashboardPage } = await import('@/features/dashboard');
              return { Component: DashboardPage };
            },
          },
          {
            path: 'security',
            lazy: async () => {
              const { AccountSecurityPage } = await import('@/features/auth');
              return {
                Component: AccountSecurityPage,
              };
            },
          },
        ],
      },
      {
        path: '/speaker',
        Component: SpeakerLayout,
        children: [
          {
            index: true,
            lazy: async () => {
              const { SpeakerDashboardPage } = await import('@/features/speaker');
              return {
                Component: SpeakerDashboardPage,
              };
            },
          },
          {
            path: 'proposals',
            lazy: async () => {
              const { SpeakerProposalsPage } = await import('@/features/speaker');
              return {
                Component: SpeakerProposalsPage,
              };
            },
          },
        ],
      },
    ],
  },
];
