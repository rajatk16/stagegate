import { Navigate, useLocation } from 'react-router';

import { Button } from '@/components/ui';
import { resolveAccountLifecycleRoute } from '@/features/account/lib/accountLifecycle';

import { AuthCard, AuthErrorAlert, AuthLoading } from '../components';
import { useAuth, useAuthAction, useAuthSession } from '../hooks';
import { AUTH_ROUTES, getReturnPath, getSafeReturnPath } from '../lib/authNavigation';

export const AuthStatusPage = () => {
  const { state, isLoading } = useAuth();

  const session = useAuthSession();

  const location = useLocation();

  const action = useAuthAction();

  const from = getSafeReturnPath(getReturnPath(location.state));

  if (isLoading) {
    return <AuthLoading />;
  }

  if (state.status === 'AUTHENTICATED') {
    return <Navigate to={from} replace />;
  }

  if (state.status === 'UNAUTHENTICATED') {
    return <Navigate to={AUTH_ROUTES.LOGIN} state={{ from }} replace />;
  }

  if (state.status === 'EMAIL_UNVERIFIED') {
    return <Navigate to={AUTH_ROUTES.VERIFY_EMAIL} state={{ from }} replace />;
  }

  if (state.status === 'BLOCKED') {
    const route = resolveAccountLifecycleRoute(state.error.code);

    if (route !== AUTH_ROUTES.STATUS) {
      return <Navigate to={route} state={{ from }} replace />;
    }
  }

  if (state.status !== 'BLOCKED' && state.status !== 'ERROR') {
    return <AuthLoading />;
  }

  return (
    <AuthCard
      title={
        state.status === 'BLOCKED' ? 'Account access restricted' : 'Unable to load your account'
      }
      description={
        state.status === 'BLOCKED'
          ? 'Your account cannot currently access StageGate.'
          : 'Please try again or sign in again.'
      }
    >
      <div className="space-y-4">
        <AuthErrorAlert message={action.error ?? state.error.message} />

        {state.identity && (
          <Button
            type="button"
            className="w-full"
            disabled={action.pending}
            onClick={() => {
              void action.run(() =>
                session.refreshSession(
                  state.status === 'BLOCKED' ? { allowActivation: false } : {},
                ),
              );
            }}
          >
            Try again
          </Button>
        )}

        <Button
          type="button"
          className="w-full"
          variant="outline"
          disabled={action.pending}
          onClick={() => {
            void action.run(() => session.logout());
          }}
        >
          Sign out
        </Button>
      </div>
    </AuthCard>
  );
};
