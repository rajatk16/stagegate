import { PageLoader } from '@/components/common';
import {
  OrganizerContentErrorBoundary,
  SpeakerContentErrorBoundary,
  RouteErrorBoundary,
} from '@/components/errors';
import { ProtectedRoute } from '@/features/auth';
import { AppLayout, PublicLayout, SpeakerLayout } from '@/layouts';

import { accountRoutes } from './accountRoutes';
import { withAuthRouteMetadata } from './authRouteMetadata';
import { authRoutes } from './authRoutes';
import { defineRouteMetadata } from './routeMetadata';

import type { RouteObject } from 'react-router';

export const routes: RouteObject[] = [
  {
    id: 'public',
    path: '/',
    Component: PublicLayout,
    ErrorBoundary: RouteErrorBoundary,
    HydrateFallback: PageLoader,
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
        }),
      },
      {
        id: 'public-not-found',
        path: '*',
        lazy: async () => {
          const { NotFoundPage } = await import('@/pages');
          return {
            Component: NotFoundPage,
          };
        },
        handle: defineRouteMetadata({
          title: 'Page not found',
        }),
      },
    ],
  },
  ...withAuthRouteMetadata(authRoutes),
  {
    id: 'authenticated',
    Component: ProtectedRoute,
    ErrorBoundary: RouteErrorBoundary,
    HydrateFallback: PageLoader,
    children: [
      {
        id: 'organizer',
        path: '/app',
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
                id: 'organization',
                path: '/app',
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
                      ...accountRoutes,
                      {
                        id: 'organizer-not-found',
                        path: '*',
                        lazy: async () => {
                          const { NotFoundPage } = await import('@/pages');
                          return {
                            Component: NotFoundPage,
                          };
                        },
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
                path: '/speaker',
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
                        path: 'proposals',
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
                        lazy: async () => {
                          const { NotFoundPage } = await import('@/pages');
                          return {
                            Component: NotFoundPage,
                          };
                        },
                        handle: defineRouteMetadata({
                          title: 'Page not found',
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
    ],
  },
];
