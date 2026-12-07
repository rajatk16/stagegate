import { EmailVerificationRoute, PublicOnlyRoute } from '@/features/auth';

import type { RouteObject } from 'react-router';

export const authRoutes: RouteObject[] = [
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
    path: 'action',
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
];
