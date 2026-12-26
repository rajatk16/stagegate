import { Link, useNavigate } from 'react-router';
import { toast } from 'sonner';

import { EmailChangeStatus } from '@stagegate/contracts';

import { Button } from '@/components/ui';
import {
  AUTH_ROUTES,
  AuthCard,
  AuthErrorAlert,
  RecentAuthenticationDialog,
  useAuth,
  useAuthAction,
  useAuthSession,
  useAuthStore,
} from '@/features/auth';

import { accountEmailApi } from '../api';
import { PermanentDeletionCard } from '../components';
import {
  useAccountEmailRecoveryStatus,
  useAccountStatus,
  useSensitiveAccountAction,
} from '../hooks';
import { requiresAssistedEmailRecovery } from '../lib';
import { assertAccountOperationCurrent, getAccountOperationToken } from '../utils';

export const RecoverEmailPage = () => {
  const { state } = useAuth();
  const session = useAuthSession();
  const navigate = useNavigate();
  const status = useAccountEmailRecoveryStatus();
  const accountStatus = useAccountStatus();
  const action = useSensitiveAccountAction();
  const logoutAction = useAuthAction();

  const errorCode = state.status === 'BLOCKED' ? state.error.code : '';

  const assistedRecovery = requiresAssistedEmailRecovery(errorCode);

  const reconcile = () => {
    if (assistedRecovery) {
      return;
    }

    action.begin(async (operation) => {
      const token = await getAccountOperationToken(operation, session);

      const result = await accountEmailApi.reconcile(token);

      assertAccountOperationCurrent(operation, session);

      if (result.requiresSignIn) {
        await session.logout();

        void navigate(AUTH_ROUTES.LOGIN, {
          replace: true,
        });

        toast.success('Email synchronization completed. Please sign in again.');

        return;
      }

      await session.refreshSession({
        allowActivation: false,
      });

      const currentState = useAuthStore.getState().state;

      if (
        currentState.status === 'AUTHENTICATED' &&
        currentState.identity.uid === operation.uid &&
        session.getGeneration() === operation.generation
      ) {
        toast.success('Account email synchronized.');
      }
    });
  };

  const change = status.data?.change;

  return (
    <div className="mx-auto w-full max-w-lg space-y-6">
      <AuthCard
        title="Recover your account email"
        description="Your verified Firebase identity requires synchronization with StageGate."
      >
        <div className="space-y-4">
          <AuthErrorAlert message={action.error ?? logoutAction.error} />
          {status.isPending && (
            <p role="status" className="text-sm">
              Checking email change information...
            </p>
          )}
          {status.isError && (
            <p role="alert" className="text-sm text-destructive">
              Unable to retrieve email change information.
            </p>
          )}

          {change && (
            <div className="space-y-3 rounded-lg border p-4">
              <div>
                <p className="text-sm font-medium">Previous email</p>
                <p className="text-sm break-all text-muted-foreground">{change.previousEmail}</p>
              </div>
              <div>
                <p className="text-sm font-medium">Requested email</p>
                <p className="text-sm break-all text-muted-foreground">{change.requestedEmail}</p>
              </div>
            </div>
          )}
          {assistedRecovery ? (
            <p role="status" className="text-sm">
              Your identity could not be matched safely to an eligible email change. Contact
              StageGate support for account recovery.
            </p>
          ) : (
            <>
              <p className="text-sm text-muted-foreground">
                Confirm your identity to complete email synchronization. StageGate will verify that
                the change belongs to your account.
              </p>
              <Button
                type="button"
                className="w-full"
                disabled={action.busy || status.isPending}
                onClick={reconcile}
              >
                Synchronize account email
              </Button>
            </>
          )}
          <Button
            type="button"
            variant="outline"
            className="w-full"
            disabled={status.isFetching}
            onClick={() => void status.refetch()}
          >
            Check email change status
          </Button>

          <Button
            type="button"
            variant="ghost"
            className="w-full"
            disabled={logoutAction.pending || action.busy}
            onClick={() => {
              void logoutAction.run(() => session.logout());
            }}
          >
            Sign out
          </Button>
          <Link
            to={AUTH_ROUTES.FORGOT_PASSWORD}
            className="block text-center text-sm underline"
            onClick={(event) => {
              event.preventDefault();
              void logoutAction.run(async () => {
                await session.logout();
                void navigate(AUTH_ROUTES.FORGOT_PASSWORD, { replace: true });
              });
            }}
          >
            Reset your password
          </Link>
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
      {accountStatus.isSuccess && accountStatus.data.canDelete && (
        <PermanentDeletionCard
          canDelete
          hasPendingEmailChange={
            change?.status === EmailChangeStatus.PENDING_VERIFICATION ||
            change?.status === EmailChangeStatus.EXPIRED
          }
        />
      )}
    </div>
  );
};
