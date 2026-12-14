import { RouterProvider } from 'react-router';

import { ApiProvider } from '@/api/apiProvider';
import { AppErrorBoundary } from '@/components/errors';
import { Toaster } from '@/components/ui';
import { AuthSessionLifecycle } from '@/features/auth';
import { UserPreferencesSynchronizer } from '@/features/userSettings';

import { router } from '../router';

import { AuthProvider } from './AuthProvider';
import { QueryProvider } from './QueryProvider';
import { ThemeProvider } from './ThemeProvider';

export const AppProviders = () => (
  <AppErrorBoundary>
    <ThemeProvider>
      <ApiProvider>
        <QueryProvider>
          <AuthProvider>
            <AuthSessionLifecycle />
            <UserPreferencesSynchronizer />
            <RouterProvider router={router} />
            <Toaster />
          </AuthProvider>
        </QueryProvider>
      </ApiProvider>
    </ThemeProvider>
  </AppErrorBoundary>
);
