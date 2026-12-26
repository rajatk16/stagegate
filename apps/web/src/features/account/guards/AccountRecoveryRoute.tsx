import { Navigate, Outlet, useLocation } from 'react-router';

import {
  AUTH_ROUTES,
  AuthLoading,
  getReturnPath,
  getSafeReturnPath,
  useAuth,
} from '@/features/auth';

import { ACCOUNT_RECOVERY_ROUTES, ACCOUNT_ROUTES, resolveAccountLifecycleRoute } from '../lib';

type RecoveryMode = 'account' | 'email' | 'deletion';

interface Props {
  mode: RecoveryMode;
}

const RECOVERY_PATHS: Record<RecoveryMode, string> = {
  account: ACCOUNT_RECOVERY_ROUTES.RECOVERY_ACCOUNT,
  email: ACCOUNT_RECOVERY_ROUTES.RECOVER_EMAIL,
  deletion: ACCOUNT_RECOVERY_ROUTES.DELETION_STATUS,
};

export const AccountRecoveryRoute = (props: Props) => {
  const { state, identity, isLoading } = useAuth();
  const location = useLocation();

  const from = getSafeReturnPath(getReturnPath(location.state));

  if (isLoading) {
    return <AuthLoading />;
  }

  switch (state.status) {
    case 'UNAUTHENTICATED':
      return <Navigate to={AUTH_ROUTES.LOGIN} state={{ from }} replace />;
    case 'EMAIL_UNVERIFIED':
      return <Navigate to={AUTH_ROUTES.VERIFY_EMAIL} state={{ from }} replace />;
    case 'AUTHENTICATED':
      return <Navigate to={props.mode === 'deletion' ? ACCOUNT_ROUTES.MANAGE : from} replace />;

    case 'ERROR':
      return <Navigate to={AUTH_ROUTES.STATUS} state={{ from }} replace />;

    case 'BLOCKED': {
      if (!identity?.emailVerified) {
        return <Navigate to={AUTH_ROUTES.STATUS} state={{ from }} replace />;
      }
      const expectedRoute = resolveAccountLifecycleRoute(state.error.code);

      if (expectedRoute !== RECOVERY_PATHS[props.mode]) {
        return <Navigate to={expectedRoute} state={{ from }} replace />;
      }

      return <Outlet />;
    }
    case 'INITIALIZING':
    case 'RESOLVING':
    case 'ACTIVATING':
      return <AuthLoading />;
  }
};
