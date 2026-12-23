import { AlertCircle, MailCheck } from 'lucide-react';

import { EmailChangeStatus, type PendingEmailChange } from '@stagegate/contracts';

import { Button } from '@/components/ui';

interface Props {
  change: PendingEmailChange;
  pending: boolean;
  onResend: () => void;
}

export const PendingEmailChangeCard = (props: Props) => {
  const expired = props.change.status === EmailChangeStatus.EXPIRED;

  return (
    <div role="status" className="space-y-4 rounded-lg border p-4">
      <div className="flex items-start gap-3">
        {expired ? (
          <AlertCircle className="mt-0.5 size-5 shrink-0" />
        ) : (
          <MailCheck className="mt-0.5 size-5 shrink-0" />
        )}
        <div className="min-w-0 space-y-1">
          <p className="font-medium">
            {expired ? 'Email-Change request expired' : 'Verification pending'}
          </p>
          <p className="text-sm break-all text-muted-foreground">{props.change.requestedEmail}</p>
          <p className="text-sm text-muted-foreground">
            {expired
              ? 'If you already verified your new email, sign in with it to recover your account. Otherwise, contact support.'
              : 'Open the verification link sent to your new email address.'}
          </p>
        </div>
      </div>
      {!expired && (
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={props.pending}
          onClick={props.onResend}
        >
          {props.pending ? 'Sending...' : 'Resend verification email'}
        </Button>
      )}
    </div>
  );
};
