import { RouterProvider } from 'react-router';

import { ApiProvider } from '@/api/apiProvider';
import { AppErrorBoundary } from '@/components/errors/AppErrorBoundary';
import { Toaster } from '@/components/ui/Sonner';
import { AuthSessionLifecycle } from '@/features/auth';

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
            <RouterProvider router={router} />
            <Toaster />
          </AuthProvider>
        </QueryProvider>
      </ApiProvider>
    </ThemeProvider>
  </AppErrorBoundary>
);
