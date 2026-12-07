import { Navigate, Outlet, useLocation } from 'react-router';

import { AuthLoading } from '../components';
import { useAuth } from '../hooks';
import { AUTH_ROUTES, getSafeReturnPath } from '../lib';

const getReturnPath = (state: unknown): unknown => {
  if (typeof state !== 'object' || state === null || !('from' in state)) {
    return undefined;
  }

  return state.from;
};

export const EmailVerificationRoute = () => {
  const { state, isLoading } = useAuth();

  const location = useLocation();
  const locationState: unknown = location.state;

  const from = getSafeReturnPath(getReturnPath(locationState));

  if (isLoading) {
    return <AuthLoading />;
  }

  switch (state.status) {
    case 'EMAIL_UNVERIFIED':
      return <Outlet />;
    case 'AUTHENTICATED':
      return <Navigate to={from} replace />;
    case 'UNAUTHENTICATED':
      return <Navigate to={AUTH_ROUTES.LOGIN} state={{ from }} replace />;
    case 'BLOCKED':
    case 'ERROR':
      return <Navigate to={AUTH_ROUTES.STATUS} state={{ from }} replace />;
    case 'ACTIVATING':
    case 'INITIALIZING':
    case 'RESOLVING':
      return <AuthLoading />;
  }
};
