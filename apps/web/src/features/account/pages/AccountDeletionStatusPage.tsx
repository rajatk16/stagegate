import { Button } from '@/components/ui';
import { AuthCard, AuthErrorAlert, useAuthAction, useAuthSession } from '@/features/auth';

import { useAccountDeletionStatus } from '../hooks';

const getDeletionMessage = (status: string): string => {
  switch (status) {
    case 'PENDING':
      return 'Your deletion request is queued.';
    case 'RUNNING':
      return 'Your account deletion is being processed.';
    case 'RETRY_WAIT':
      return 'Deletion is awaiting another processing attempt.';
    case 'MANUAL_REVIEW':
      return 'Your request requires additional review. Contact support for assistance.';
    case 'COMPLETED':
      return 'The server reports that account deletion has completed.';
    default:
      return 'Your deletion request is being processed.';
  }
};

export const AccountDeletionStatusPage = () => {
  const session = useAuthSession();
  const query = useAccountDeletionStatus();
  const action = useAuthAction();
  const deletion = query.data?.deletion;

  return (
    <AuthCard
      title="Account deletion"
      description="Your StageGate account is no longer available for normal use."
    >
      <div className="space-y-4">
        <AuthErrorAlert message={action.error} />
        {query.isPending && (
          <p role="alert" className="text-sm">
            Retrieving deletion status...
          </p>
        )}

        {query.isError && (
          <p role="alert" className="text-sm text-destructive">
            Unable to retrieve the current status. Authentication may no longer be available after
            identity removal.
          </p>
        )}

        {deletion && (
          <div className="space-y-2 rounded-lg border p-4">
            <p role="status" className="text-sm font-medium">
              {getDeletionMessage(deletion.status)}
            </p>
            <p className="text-sm text-muted-foreground">
              Requested on {new Date(deletion.requestedAt).toLocaleString()}
            </p>
            <p className="text-xs break-all text-muted-foreground">
              Reference: {deletion.deletionId}
            </p>
          </div>
        )}
        {query.isSuccess && !deletion && (
          <p className="text-sm text-muted-foreground">
            Deletion status is currently unavailable. Contact support if you need assistance.
          </p>
        )}
        <p className="text-sm text-muted-foreground">
          You do not need to remain signed in while your deletion request is processed.
        </p>
        <Button
          className="w-full"
          type="button"
          variant="outline"
          disabled={query.isFetching}
          onClick={() => void query.refetch()}
        >
          Check status
        </Button>
        <Button
          className="w-full"
          type="button"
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
