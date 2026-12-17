import { useRef, useState } from 'react';
import { toast } from 'sonner';

import { Button, Card, CardContent, CardHeader, CardTitle, Skeleton } from '@/components/ui';
import { normalizeAuthError, RecentAuthenticationDialog, useAuthSession } from '@/features/auth';

import { useAccountDetails, useDeactivateAccount } from '../hooks';
import { assertAccountOperationCurrent, captureAccountOperationSession } from '../utils';

import { AccountConfirmationDialog } from './AccountConfirmationDialog';

import type { AccountOperationSession } from '../types';

export const AccountDangerZone = () => {
  const session = useAuthSession();
  const account = useAccountDetails();
  const deactivate = useDeactivateAccount();

  const [confirmOpen, setConfirmOpen] = useState(false);
  const [reauthOpen, setReauthOpen] = useState(false);

  const operationRef = useRef<AccountOperationSession | null>(null);
  const expectedVersionRef = useRef<number | null>(null);
  const submittingRef = useRef(false);

  const resetOperation = () => {
    operationRef.current = null;
    expectedVersionRef.current = null;
  };

  const startDeactivation = () => {
    if (!account.data) {
      return;
    }

    try {
      operationRef.current = captureAccountOperationSession(session);

      expectedVersionRef.current = account.data.version;

      setConfirmOpen(true);
    } catch (error) {
      toast.error(normalizeAuthError(error).message);
    }
  };

  const executeDeactivation = async () => {
    if (submittingRef.current) {
      return;
    }

    const operation = operationRef.current;

    const expectedVersion = expectedVersionRef.current;

    if (!operation || expectedVersion === null) {
      return;
    }

    submittingRef.current = true;

    try {
      assertAccountOperationCurrent(operation, session);

      await deactivate.mutateAsync({
        operation,
        input: {
          confirmation: 'DEACTIVATE',
          expectedVersion,
        },
      });

      setReauthOpen(false);
      resetOperation();

      toast.success('Your account has been deactivated.');
    } catch (error) {
      toast.error(normalizeAuthError(error).message);

      setReauthOpen(false);
      resetOperation();
    } finally {
      submittingRef.current = false;
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-destructive">Danger zone</CardTitle>
      </CardHeader>

      <CardContent className="divide-y">
        <div className="flex flex-wrap items-center justify-between gap-4 py-4">
          <div className="space-y-1">
            <h3 className="font-medium">Deactivate account</h3>
            <p className="text-sm text-muted-foreground">
              Temporarily disable your account and sign out of all devices. Your profile and
              preferences will be preserved.
            </p>
          </div>

          {account.isPending ? (
            <Skeleton className="h-9 w-28" />
          ) : (
            <Button
              variant="outline"
              className="text-destructive"
              disabled={!account.data || deactivate.isPending}
              onClick={startDeactivation}
            >
              Deactivate
            </Button>
          )}
          {account.isError && (
            <div role="alert" className="w-full space-y-2">
              <p className="text-sm text-destructive">Account details could not be loaded.</p>
              <Button variant="outline" size="sm" onClick={() => void account.refetch()}>
                Try again
              </Button>
            </div>
          )}
        </div>

        <div className="flew-wrap flex items-center justify-between gap-4 py-4">
          <div className="space-y-1">
            <h3 className="font-medium">Delete Account</h3>
            <p className="text-sm text-muted-foreground">
              Permanent account deletion is not available yet.
            </p>
          </div>
          <Button variant="destructive" disabled>
            Delete account
          </Button>
        </div>
      </CardContent>

      <AccountConfirmationDialog
        action="DEACTIVATE"
        open={confirmOpen}
        onOpenChange={(open) => {
          setConfirmOpen(open);

          if (!open) {
            resetOperation();
          }
        }}
        onConfirm={() => {
          setConfirmOpen(false);
          setReauthOpen(true);
        }}
      />
      <RecentAuthenticationDialog
        open={reauthOpen}
        onOpenChange={(open) => {
          if (submittingRef.current) {
            return;
          }

          setReauthOpen(open);

          if (!open) {
            resetOperation();
          }
        }}
        onConfirmed={executeDeactivation}
      />
    </Card>
  );
};
