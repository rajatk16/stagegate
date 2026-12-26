import { PageLoader } from '@/components/common';
import { RouteErrorBoundary } from '@/components/errors';
import {
  DeactivatedAccountRecoveryRoute,
  DeletionPendingRoute,
  EmailAccountRecoveryRoute,
} from '@/features/account/guards';
import { EmailVerificationRoute, PublicOnlyRoute } from '@/features/auth';
import { AuthLayout } from '@/layouts';

import type { RouteObject } from 'react-router';

export const authRoutes: RouteObject[] = [
  {
    id: 'auth',
    path: '/auth',
    Component: AuthLayout,
    ErrorBoundary: RouteErrorBoundary,
    HydrateFallback: PageLoader,
    children: [
      {
        Component: PublicOnlyRoute,
        children: [
          {
            path: 'login',
            lazy: async () => {
              const { LoginPage } = await import('@/features/auth');
              return {
                Component: LoginPage,
              };
            },
          },
          {
            path: 'register',
            lazy: async () => {
              const { RegisterPage } = await import('@/features/auth');
              return {
                Component: RegisterPage,
              };
            },
          },
          {
            path: 'forgot-password',
            lazy: async () => {
              const { ForgotPasswordPage } = await import('@/features/auth');
              return {
                Component: ForgotPasswordPage,
              };
            },
          },
        ],
      },
      {
        Component: EmailVerificationRoute,
        children: [
          {
            path: 'verify-email',
            lazy: async () => {
              const { VerifyEmailPage } = await import('@/features/auth');
              return {
                Component: VerifyEmailPage,
              };
            },
          },
        ],
      },
      {
        path: 'reset-password',
        lazy: async () => {
          const { ResetPasswordPage } = await import('@/features/auth');
          return {
            Component: ResetPasswordPage,
          };
        },
      },
      {
        path: 'email-action',
        lazy: async () => {
          const { EmailActionPage } = await import('@/features/auth');
          return {
            Component: EmailActionPage,
          };
        },
      },
      {
        path: 'status',
        lazy: async () => {
          const { AuthStatusPage } = await import('@/features/auth');
          return {
            Component: AuthStatusPage,
          };
        },
      },
      {
        Component: DeactivatedAccountRecoveryRoute,
        children: [
          {
            path: 'recover-account',
            lazy: async () => {
              const { RecoverAccountPage } =
                await import('@/features/account/pages/RecoverAccountPage');
              return {
                Component: RecoverAccountPage,
              };
            },
          },
        ],
      },
      {
        Component: EmailAccountRecoveryRoute,
        children: [
          {
            path: 'recover-email',
            lazy: async () => {
              const { RecoverEmailPage } =
                await import('@/features/account/pages/RecoverEmailPage');
              return {
                Component: RecoverEmailPage,
              };
            },
          },
        ],
      },
      {
        Component: DeletionPendingRoute,
        children: [
          {
            path: 'deletion-status',
            lazy: async () => {
              const { AccountDeletionStatusPage } =
                await import('@/features/account/pages/AccountDeletionStatusPage');
              return {
                Component: AccountDeletionStatusPage,
              };
            },
          },
        ],
      },
      {
        path: 'account-deleted',
        lazy: async () => {
          const { AccountDeletionAcceptedPage } =
            await import('@/features/account/pages/AccountDeletionAcceptedPage');
          return {
            Component: AccountDeletionAcceptedPage,
          };
        },
      },
    ],
  },
];
