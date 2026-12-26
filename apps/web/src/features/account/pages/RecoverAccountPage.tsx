import { toast } from 'sonner';

import { Button } from '@/components/ui';
import {
  AuthCard,
  AuthErrorAlert,
  RecentAuthenticationDialog,
  useAuthAction,
  useAuthSession,
  useAuthStore,
} from '@/features/auth';

import { accountApi } from '../api';
import { PermanentDeletionCard } from '../components';
import { useAccountStatus, useSensitiveAccountAction } from '../hooks';
import { assertAccountOperationCurrent, getAccountOperationToken } from '../utils';

export const RecoverAccountPage = () => {
  const session = useAuthSession();
  const status = useAccountStatus();
  const action = useSensitiveAccountAction();
  const logoutAction = useAuthAction();

  const reactivate = () => {
    if (!status.data?.canReactivate) {
      return;
    }

    action.begin(async (operation) => {
      const token = await getAccountOperationToken(operation, session);

      await accountApi.reactivate(token);

      assertAccountOperationCurrent(operation, session);

      await session.refreshSession({
        allowActivation: false,
      });

      const currentState = useAuthStore.getState().state;

      if (
        currentState.status === 'AUTHENTICATED' &&
        currentState.identity.uid === operation.uid &&
        session.getGeneration() === operation.generation
      ) {
        toast.success('Your account has been reactivated.');
      }
    });
  };

  return (
    <div className="mx-auto w-full max-w-lg space-y-6">
      <AuthCard
        title="Reactivate your account"
        description="Your StageGate account is currently deactivated."
      >
        <div className="space-y-4">
          <AuthErrorAlert message={action.error ?? logoutAction.error} />

          {status.isPending && (
            <p role="status" className="text-sm">
              Checking whether your account can be reactivated...
            </p>
          )}

          {status.isError && (
            <AuthErrorAlert message={'Unable to determine account status. Please try again.'} />
          )}

          {status.isSuccess && status.data.canReactivate && (
            <p className="text-sm text-muted-foreground">
              Confirm your identity to restore access to your StageGate account.
            </p>
          )}

          {status.isSuccess && !status.data.canReactivate && (
            <p role="status" className="text-sm text-muted-foreground">
              Your account is not ready for reactivation. Outstanding session revocation or account
              restrictions may still require resolution.
            </p>
          )}

          <Button
            className="w-full"
            type="button"
            disabled={!status.data?.canReactivate || action.busy || status.isFetching}
            onClick={reactivate}
          >
            Reactivate account
          </Button>

          <Button
            className="w-full"
            variant="outline"
            type="button"
            disabled={status.isFetching}
            onClick={() => void status.refetch()}
          >
            Check account status
          </Button>

          <Button
            className="w-full"
            variant="ghost"
            type="button"
            disabled={logoutAction.pending || action.busy}
            onClick={() => {
              void logoutAction.run(() => session.logout());
            }}
          >
            Sign out
          </Button>

          <RecentAuthenticationDialog
            open={action.open}
            assertCurrent={action.assertCurrent}
            onOpenChange={(nextOpen) => {
              if (!nextOpen) {
                close();
              }
            }}
            onConfirmed={action.confirm}
          />
        </div>
      </AuthCard>

      {status.isSuccess && status.data.canDelete && <PermanentDeletionCard canDelete />}
    </div>
  );
};
