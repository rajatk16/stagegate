import { EmailVerificationRoute, PublicOnlyRoute } from '@/features/auth';

import { routeSegments } from './paths';
import { defineRouteMetadata } from './routeMetadata';

import type { RouteObject } from 'react-router';

export const authRoutes: RouteObject[] = [
  {
    id: 'public-only-auth',
    Component: PublicOnlyRoute,
    children: [
      {
        id: 'login',
        path: routeSegments.auth.login,
        lazy: async () => {
          const { LoginPage } = await import('@/features/auth');
          return {
            Component: LoginPage,
          };
        },
        handle: defineRouteMetadata({
          title: 'Sign in',
          breadcrumb: false,
        }),
      },
      {
        id: 'register',
        path: routeSegments.auth.register,
        lazy: async () => {
          const { RegisterPage } = await import('@/features/auth');
          return {
            Component: RegisterPage,
          };
        },
        handle: defineRouteMetadata({
          title: 'Create account',
          breadcrumb: false,
        }),
      },
      {
        id: 'forgot-password',
        path: routeSegments.auth.forgotPassword,
        lazy: async () => {
          const { ForgotPasswordPage } = await import('@/features/auth');
          return {
            Component: ForgotPasswordPage,
          };
        },
        handle: defineRouteMetadata({
          title: 'Forgot password',
          breadcrumb: false,
        }),
      },
    ],
  },
  {
    id: 'email-verification',
    Component: EmailVerificationRoute,
    children: [
      {
        id: 'verify-email',
        path: routeSegments.auth.verifyEmail,
        lazy: async () => {
          const { VerifyEmailPage } = await import('@/features/auth');
          return {
            Component: VerifyEmailPage,
          };
        },
        handle: defineRouteMetadata({
          title: 'Verify email',
          breadcrumb: false,
        }),
      },
    ],
  },
  {
    id: 'reset-password',
    path: routeSegments.auth.resetPassword,
    lazy: async () => {
      const { ResetPasswordPage } = await import('@/features/auth');
      return {
        Component: ResetPasswordPage,
      };
    },
    handle: defineRouteMetadata({
      title: 'Reset password',
      breadcrumb: false,
    }),
  },
  {
    id: 'email-action',
    path: routeSegments.auth.emailAction,
    lazy: async () => {
      const { EmailActionPage } = await import('@/features/auth');
      return {
        Component: EmailActionPage,
      };
    },
    handle: defineRouteMetadata({
      title: 'Account verification',
      breadcrumb: false,
    }),
  },
  {
    id: 'auth-status',
    path: routeSegments.auth.status,
    lazy: async () => {
      const { AuthStatusPage } = await import('@/features/auth');
      return {
        Component: AuthStatusPage,
      };
    },
    handle: defineRouteMetadata({
      title: 'Account status',
      breadcrumb: false,
    }),
  },
  {
    id: 'email-change-recovery',
    path: routeSegments.auth.emailChangeRecovery,
    handle: defineRouteMetadata({
      title: 'Email Recovery',
      breadcrumb: false,
    }),
    lazy: async () => {
      const { EmailChangeRecoveryPage } = await import('@/features/account');
      return {
        Component: EmailChangeRecoveryPage,
      };
    },
  },
  {
    id: 'account-deletion-accepted',
    path: routeSegments.auth.deletionAccepted,
    handle: defineRouteMetadata({
      title: 'Account deletion',
      breadcrumb: false,
    }),
    lazy: async () => {
      const { AccountDeletionAcceptedPage } = await import('@/features/account');
      return {
        Component: AccountDeletionAcceptedPage,
      };
    },
  },
];
