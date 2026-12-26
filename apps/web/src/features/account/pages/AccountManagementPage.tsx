import { EmailChangeStatus, UserStatus } from '@stagegate/contracts';

import { Button } from '@/components/ui';

import { AccountStatusCard, DeactivateAccountCard, PermanentDeletionCard } from '../components';
import { useAccountEmailStatus, useAccountStatus } from '../hooks';

export const AccountManagementPage = () => {
  const account = useAccountStatus();
  const emailChange = useAccountEmailStatus();

  if (account.isPending) {
    return (
      <p role="status" className="text-sm">
        Loading account status...
      </p>
    );
  }

  if (account.isError) {
    return (
      <section className="space-y-4">
        <p role="alert" className="text-sm text-destructive">
          Unable to load account status. Destructive operations are currently unavailable.
        </p>
        <Button type="button" variant="outline" onClick={() => void account.refetch()}>
          Try again
        </Button>
      </section>
    );
  }

  const change = emailChange.data?.change;

  const unresolvedEmailChange =
    !emailChange.isSuccess ||
    change?.status === EmailChangeStatus.PENDING_VERIFICATION ||
    change?.status === EmailChangeStatus.EXPIRED;

  return (
    <section className="space-y-6">
      <header className="space-y-1">
        <h2 className="text-xl font-semibold">Account management</h2>

        <p className="text-sm text-muted-foreground">
          Manage the availability and lifecycle of your StageGate account.
        </p>
      </header>
      <AccountStatusCard account={account.data} />
      <DeactivateAccountCard
        disabled={account.data.status !== UserStatus.ACTIVE || unresolvedEmailChange}
      />
      <PermanentDeletionCard
        canDelete={account.data.canDelete}
        hasPendingEmailChange={
          change?.status === EmailChangeStatus.PENDING_VERIFICATION ||
          change?.status === EmailChangeStatus.EXPIRED
        }
      />
    </section>
  );
};
