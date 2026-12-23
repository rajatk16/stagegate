import { zodResolver } from '@hookform/resolvers/zod';
import { useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';

import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Input,
  Label,
  Skeleton,
} from '@/components/ui';
import {
  normalizeAuthError,
  RecentAuthenticationDialog,
  useAuth,
  useAuthSession,
} from '@/features/auth';

import { useAccountEmailStatus, useRequestEmailChange } from '../hooks';
import { changeEmailSchema } from '../schemas';
import {
  assertAccountOperationCurrent,
  captureAccountOperationSession,
  isAccountOperationCurrent,
} from '../utils';

import { PendingEmailChangeCard } from './PendingEmailChangeCard';

import type { ChangeEmailFormValues } from '../schemas';
import type { AccountOperationSession } from '../types';

interface PendingOperation {
  email: string;
  operation: AccountOperationSession;
}

export const ChangeEmailCard = () => {
  const { user } = useAuth();
  const session = useAuthSession();

  const status = useAccountEmailStatus();
  const request = useRequestEmailChange();

  const [reauthOpen, setReauthOpen] = useState(false);

  const operationRef = useRef<PendingOperation | null>(null);

  const submittingRef = useRef(false);

  const form = useForm<ChangeEmailFormValues>({
    resolver: zodResolver(changeEmailSchema),
    defaultValues: {
      email: '',
    },
  });

  const start = (email: string) => {
    if (email === user?.email) {
      form.setError('email', {
        message: 'Enter a different email address.',
      });

      return;
    }

    try {
      operationRef.current = {
        email,
        operation: captureAccountOperationSession(session),
      };

      setReauthOpen(true);
    } catch (error) {
      toast.error(normalizeAuthError(error).message);
    }
  };

  const execute = async () => {
    const pending = operationRef.current;

    if (!pending || submittingRef.current) {
      return;
    }

    submittingRef.current = true;

    try {
      assertAccountOperationCurrent(pending.operation, session);

      await request.mutateAsync(pending);

      if (isAccountOperationCurrent(pending.operation, session)) {
        form.reset();

        toast.success('Verification email sent.');
      }
    } catch (error) {
      if (isAccountOperationCurrent(pending.operation, session)) {
        toast.error(normalizeAuthError(error).message);
      }
    } finally {
      operationRef.current = null;
      submittingRef.current = false;
      setReauthOpen(false);
    }
  };

  const handleChangeEmailSubmit = form.handleSubmit(({ email }) => {
    start(email);
  });

  return (
    <Card>
      <CardHeader>
        <CardTitle>Email address</CardTitle>
        <CardDescription>
          Manage the email address associated with your StageGate account.
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-5">
        <div className="space-y-1">
          <Label>Current email</Label>
          <p className="text-sm font-medium break-all">{user?.email}</p>
        </div>
        {status.isPending ? (
          <Skeleton className="h-28 w-full" />
        ) : status.isError ? (
          <div className="space-y-2">
            <p role="alert" className="text-sm text-destructive">
              Email-change status could not be loaded.
            </p>
            <Button variant="outline" onClick={() => void status.refetch()}>
              Try again
            </Button>
          </div>
        ) : status.data.change ? (
          <PendingEmailChangeCard
            change={status.data.change}
            pending={request.isPending}
            onResend={() => {
              // eslint-disable-next-line @typescript-eslint/no-non-null-assertion
              start(status.data.change!.requestedEmail);
            }}
          />
        ) : (
          <form className="space-y-4" onSubmit={(event) => void handleChangeEmailSubmit(event)}>
            <div className="space-y-2">
              <Label htmlFor="new-email">New email address</Label>
              <Input
                id="new-email"
                type="email"
                autoComplete="email"
                maxLength={254}
                disabled={request.isPending}
                aria-invalid={Boolean(form.formState.errors.email)}
                aria-describedby="new-email-help"
                {...form.register('email')}
              />

              <p id="new-email-help" className="text-sm text-muted-foreground">
                Your email will not change until you verify the new address.
              </p>

              {form.formState.errors.email && (
                <p role="alert" className="text-sm text-destructive">
                  {form.formState.errors.email.message}
                </p>
              )}
            </div>
            <Button type="submit" disabled={request.isPending || !form.formState.isDirty}>
              Change email
            </Button>
          </form>
        )}
        <RecentAuthenticationDialog
          open={reauthOpen}
          onOpenChange={(open) => {
            if (submittingRef.current) {
              return;
            }

            setReauthOpen(open);

            if (!open) {
              operationRef.current = null;
            }
          }}
          onConfirmed={execute}
        />
      </CardContent>
    </Card>
  );
};
