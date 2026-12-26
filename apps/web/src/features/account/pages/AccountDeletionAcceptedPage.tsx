import { Link, useLocation } from 'react-router';

import { Button } from '@/components/ui';
import {
  AUTH_ROUTES,
  AuthCard,
  AuthErrorAlert,
  useAuth,
  useAuthAction,
  useAuthSession,
} from '@/features/auth';

const wasAccepted = (state: unknown): boolean =>
  typeof state === 'object' && state !== null && 'accepted' in state && state.accepted === true;

export const AccountDeletionAcceptedPage = () => {
  const location = useLocation();
  const { identity } = useAuth();
  const session = useAuthSession();
  const action = useAuthAction();
  const accepted = wasAccepted(location.state);

  return (
    <AuthCard
      title={accepted ? 'Deletion request accepted' : 'Account deletion'}
      description={
        accepted
          ? 'Your permanent account deletion request has been submitted.'
          : 'Information about StageGate account deletion.'
      }
    >
      <div className="space-y-4">
        <p className="text-sm text-muted-foreground">
          Account deletion continues in the background after the request is accepted.
        </p>
        <p className="text-sm text-muted-foreground">
          This page is not confirmation that every deletion step has completed.
        </p>
        {identity && (
          <>
            <AuthErrorAlert message={action.error} />
            <Button
              type="button"
              className="w-full"
              disabled={action.pending}
              onClick={() => {
                void action.run(() => session.logout());
              }}
            >
              Sign out
            </Button>
          </>
        )}
        <Button asChild className="w-full">
          <Link to="/" replace>
            Return to StageGate
          </Link>
        </Button>
        <Link to={AUTH_ROUTES.LOGIN} className="block text-center text-sm underline">
          Sign in
        </Link>
      </div>
    </AuthCard>
  );
};
