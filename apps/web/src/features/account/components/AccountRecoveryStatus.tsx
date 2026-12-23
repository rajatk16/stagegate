import { AlertCircle, LoaderCircle, ShieldCheck } from 'lucide-react';

import { AccountSessionRevocationStatus } from '@stagegate/contracts';

import { Button } from '@/components/ui';

interface Props {
  status: AccountSessionRevocationStatus;
  refreshing: boolean;
  onRefresh: () => void;
}

export const AccountRecoveryStatus = (props: Props) => {
  if (props.status === AccountSessionRevocationStatus.COMPLETED) {
    return (
      <div role="status" className="flex items-start gap-3 rounded-lg border p-4 text-left">
        <ShieldCheck className="mt-0.5 size-5 shrink-0" />
        <div className="space-y-1">
          <p className="font-medium">Ready for reactivation</p>
          <p className="text-sm text-muted-foreground">
            Your previous sessions have been revoked. Verify your identity to restore access.
          </p>
        </div>
      </div>
    );
  }

  if (
    props.status === AccountSessionRevocationStatus.FAILED ||
    props.status === AccountSessionRevocationStatus.NOT_REQUIRED
  ) {
    return (
      <div className="space-y-3 rounded-lg border border-destructive/30 p-4 text-left" role="alert">
        <div className="flex items-center gap-2">
          <AlertCircle className="size-5 text-destructive" />
          <p className="font-medium">Recovery temporarily unavailable</p>
        </div>
        <p className="text-sm text-muted-foreground">
          We could not confirm that all previous sessions have been revoked. Your account remains
          protected.
        </p>
        <p className="text-sm text-muted-foreground">
          Check again later or contact StageGate support if the issue persists.
        </p>
        <Button variant="outline" size="sm" disabled={props.refreshing} onClick={props.onRefresh}>
          Check again
        </Button>
      </div>
    );
  }

  return (
    <div
      role="status"
      aria-live="polite"
      className="flex items-start gap-3 rounded-lg border p-4 text-left"
    >
      <LoaderCircle className="mt-0.5 size-5 shrink-0 animate-spin" />
      <div className="space-y-1">
        <p className="font-medium">Revoking previous sessions</p>
        <p className="text-sm text-muted-foreground">
          Your account will be ready for reactivation once this process completes.
        </p>
        <div className="text-xs text-muted-foreground">This status updates automatically.</div>
      </div>
    </div>
  );
};
