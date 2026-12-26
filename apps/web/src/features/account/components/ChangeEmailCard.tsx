import { useQueryClient } from '@tanstack/react-query';
import { useState, type SubmitEvent } from 'react';
import { toast } from 'sonner';
import z from 'zod';

import { EmailChangeStatus } from '@stagegate/contracts';

import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Input,
  Label,
} from '@/components/ui';
import {
  AuthClientError,
  AuthErrorAlert,
  RecentAuthenticationDialog,
  useAuth,
  useAuthSession,
} from '@/features/auth';

import { accountEmailApi } from '../api';
import { accountQueryKeys } from '../constants';
import { useAccountEmailStatus, useSensitiveAccountAction } from '../hooks';
import { sendEmailChangeVerification } from '../lib';
import {
  assertAccountOperationCurrent,
  getAccountOperationToken,
  isAccountOperationCurrent,
} from '../utils';

const emailSchema = z.email('Enter a valid email address.').trim().max(254);

export const ChangeEmailCard = () => {
  const { user } = useAuth();
  const session = useAuthSession();
  const queryClient = useQueryClient();
  const query = useAccountEmailStatus();
  const action = useSensitiveAccountAction();

  const [email, setEmail] = useState('');
  const [validationError, setValidationError] = useState<string | null>(null);

  const change = query.data?.change;

  const isPending = change?.status === EmailChangeStatus.PENDING_VERIFICATION;
  const isExpired = change?.status === EmailChangeStatus.EXPIRED;

  if (!user) {
    return null;
  }

  const requestChange = (requestedEmail: string) => {
    const parsed = emailSchema.safeParse(requestedEmail);

    if (!parsed.success) {
      setValidationError(parsed.error.issues[0]?.message ?? 'Enter a valid email address.');

      return;
    }

    if (parsed.data.toLowerCase() === user.email.toLowerCase()) {
      setValidationError('Enter an email address different from your current email.');
      return;
    }

    setValidationError(null);

    action.begin(async (operation) => {
      const key = accountQueryKeys.emailChange(operation.uid, operation.generation);

      const token = await getAccountOperationToken(operation, session);

      try {
        const response = await accountEmailApi.request(
          {
            email: parsed.data,
          },
          token,
        );

        assertAccountOperationCurrent(operation, session);

        queryClient.setQueryData(key, response);

        try {
          await sendEmailChangeVerification(operation, session, response.change.requestedEmail);
        } catch {
          assertAccountOperationCurrent(operation, session);

          throw new AuthClientError('EMAIL_CHANGE_SEND_FAILED');
        }

        assertAccountOperationCurrent(operation, session);

        setEmail('');

        toast.success('A confirmation link has been sent to your new email address.');
      } finally {
        if (isAccountOperationCurrent(operation, session)) {
          void queryClient.invalidateQueries({
            queryKey: key,
          });
        }
      }
    });
  };

  const submit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();

    requestChange(email);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Email address</CardTitle>
        <CardDescription>
          Manage the email address associated with your StageGate account.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-5">
        <div>
          <p className="text-sm font-medium">Current email</p>
          <p className="text-sm break-all text-muted-foreground">{user.email}</p>
        </div>
        <AuthErrorAlert message={validationError ?? action.error} />
        {query.isPending && (
          <p role="status" className="text-sm">
            Checking pending email changes...
          </p>
        )}

        {query.isError && (
          <div className="space-y-2">
            <p role="alert" className="text-sm text-destructive">
              Unable to determine your current email-change status.
            </p>

            <Button type="button" variant="outline" onClick={() => void query.refetch()}>
              Check again
            </Button>
          </div>
        )}
        {query.isSuccess && isPending && (
          <div
            role="status"
            className="space-y-3 rounded-lg border border-amber-500/40 bg-amber-500/5 p-4"
          >
            <p className="font-medium">Email change pending</p>
            <p className="text-sm break-all">Requested email: {change.requestedEmail}</p>
            <p className="text-sm text-muted-foreground">
              Your current StageGate email remains unchanged until verification and account
              synchronization are complete.
            </p>
            <Button
              type="button"
              variant="outline"
              disabled={action.busy}
              onClick={() => {
                requestChange(change.requestedEmail);
              }}
            >
              Resend confirmation
            </Button>
            <Button
              type="button"
              variant="ghost"
              disabled={query.isFetching}
              onClick={() => void query.refetch()}
            >
              Check status
            </Button>
          </div>
        )}
        {query.isSuccess && isExpired && (
          <div className="space-y-2 rounded-lg border p-4">
            <p className="font-medium">Email change expired</p>

            <p className="text-sm text-muted-foreground">
              The previous request requires resolution before a new email can be requested. Contact
              support if the problem persists.
            </p>

            <Button type="button" variant="outline" onClick={() => void query.refetch()}>
              Check status
            </Button>
          </div>
        )}

        {query.isSuccess && !isPending && !isExpired && (
          <form onSubmit={submit} className="space-y-3">
            <div className="space-y-2">
              <Label htmlFor="new-account-email">New email address</Label>

              <Input
                id="new-account-email"
                type="email"
                autoComplete="email"
                maxLength={254}
                value={email}
                required
                disabled={action.busy}
                onChange={(event) => {
                  setEmail(event.target.value);
                }}
              />
            </div>

            <Button type="submit" disabled={action.busy || !email.trim()}>
              Change email
            </Button>
          </form>
        )}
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
      </CardContent>
    </Card>
  );
};
