/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
import { Link, Navigate, useLocation } from 'react-router';

import { AccountErrorCode } from '@stagegate/contracts';

import { paths } from '@/app/router/paths';
import { PageContainer } from '@/components/common';
import { Button } from '@/components/ui';

import { AuthCard, AuthErrorAlert, AuthLoading } from '../components';
import { useAuth, useAuthAction, useAuthSession } from '../hooks';
import { AUTH_ROUTES, getSafeReturnPath } from '../lib';

export const AuthStatusPage = () => {
  const { state, isLoading } = useAuth();
  const session = useAuthSession();

  const location = useLocation();

  const action = useAuthAction();

  if (isLoading) {
    return <AuthLoading />;
  }

  if (state.status === 'AUTHENTICATED') {
    return <Navigate to={getSafeReturnPath(location.state?.from)} replace />;
  }

  if (state.status === 'UNAUTHENTICATED') {
    return <Navigate to={AUTH_ROUTES.LOGIN} replace />;
  }

  if (state.status === 'EMAIL_UNVERIFIED') {
    return <Navigate to={AUTH_ROUTES.VERIFY_EMAIL} state={location.state} replace />;
  }

  if (state.status !== 'BLOCKED' && state.status !== 'ERROR') {
    return <AuthLoading />;
  }

  if (
    state.status === 'BLOCKED' &&
    state.error.code === AccountErrorCode.EMAIL_CHANGE_RECONCILIATION_REQUIRED.toString()
  ) {
    return (
      <PageContainer>
        <div className="space-y-4">
          <p className="text-sm text-muted-foreground">
            Your verified email address has changed. Synchronize your account to continue.
          </p>

          <Button asChild className="w-full">
            <Link to={paths.auth.emailChangeRecovery}>Synchronize email address</Link>
          </Button>
        </div>
      </PageContainer>
    );
  }

  if (state.status === 'BLOCKED' && state.error.code === 'ACCOUNT_INACTIVE') {
    return (
      <PageContainer>
        <Button asChild className="w-full">
          <Link to="/auth/recover-account">Check account recovery</Link>
        </Button>
      </PageContainer>
    );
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
            className="w-full"
            disabled={action.pending}
            onClick={() => void action.run(() => session.refreshSession())}
          >
            Try again
          </Button>
        )}

        <Button
          variant="outline"
          className="w-full"
          disabled={action.pending}
          onClick={() => void action.run(() => session.logout())}
        >
          Sign out
        </Button>
      </div>
    </AuthCard>
  );
};
