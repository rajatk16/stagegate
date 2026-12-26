import { Navigate, Outlet, useLocation } from 'react-router';

import { resolveAccountLifecycleRoute } from '@/features/account';

import { AuthLoading } from '../components';
import { useAuth } from '../hooks';
import { AUTH_ROUTES, getSafeReturnPath } from '../lib';

export const ProtectedRoute = () => {
  const { state, isLoading } = useAuth();

  const location = useLocation();

  const from = getSafeReturnPath(location.pathname + location.search + location.hash);

  if (isLoading) {
    return <AuthLoading />;
  }

  switch (state.status) {
    case 'AUTHENTICATED':
      return <Outlet />;
    case 'UNAUTHENTICATED':
      return <Navigate to={AUTH_ROUTES.LOGIN} state={{ from }} replace />;
    case 'EMAIL_UNVERIFIED':
      return <Navigate to={AUTH_ROUTES.VERIFY_EMAIL} state={{ from }} replace />;
    case 'BLOCKED':
      return (
        <Navigate to={resolveAccountLifecycleRoute(state.error.code)} state={{ from }} replace />
      );
    case 'ERROR':
      return <Navigate to={AUTH_ROUTES.STATUS} state={{ from }} replace />;
    case 'ACTIVATING':
    case 'INITIALIZING':
    case 'RESOLVING':
      return <AuthLoading />;
  }
};
