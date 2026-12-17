import { UserRound } from 'lucide-react';
import { useRef, useState } from 'react';
import { Navigate } from 'react-router';
import { toast } from 'sonner';

import { UserStatus } from '@stagegate/contracts';

import { Button, Skeleton } from '@/components/ui';
import {
  LogoutButton,
  normalizeAuthError,
  RecentAuthenticationDialog,
  useAuth,
  useAuthSession,
} from '@/features/auth';

import { AccountRecoveryStatus } from '../components';
import { useAccountStatus, useReactivateAccount } from '../hooks';
import { assertAccountOperationCurrent, captureAccountOperationSession } from '../utils';

import type { AccountOperationSession } from '../types';

export const AccountRecoveryPage = () => {
  const session = useAuthSession();
  const { identity, isAuthenticated, isLoading } = useAuth();
  const status = useAccountStatus();
  const reactivate = useReactivateAccount();

  const [reauthOpen, setReauthOpen] = useState(false);

  const operationRef = useRef<AccountOperationSession | null>(null);
  const submittingRef = useRef(false);

  const startReactivation = () => {
    try {
      operationRef.current = captureAccountOperationSession(session);

      setReauthOpen(true);
    } catch (error) {
      toast.error(normalizeAuthError(error).message);
    }
  };

  const executeReactivation = async () => {
    if (submittingRef.current) {
      return;
    }

    const operation = operationRef.current;

    if (!operation) {
      return;
    }

    submittingRef.current = true;

    try {
      assertAccountOperationCurrent(operation, session);

      await reactivate.mutateAsync({
        operation,
      });

      setReauthOpen(false);
      operationRef.current = null;

      toast.success('Your account has been reactivated.');
    } catch (error) {
      toast.error(normalizeAuthError(error).message);
      setReauthOpen(false);
      operationRef.current = null;

      await status.refetch();
    } finally {
      submittingRef.current = false;
    }
  };

  if (isLoading) {
    return (
      <div role="status" aria-label="Loading session" className="space-y-4">
        <Skeleton className="mx-auto size-16 rounded-full" />
        <Skeleton className="h-7 w-full" />
        <Skeleton className="h-20 w-full" />
      </div>
    );
  }

  if (isAuthenticated) {
    return <Navigate to="/app" replace />;
  }

  if (!identity) {
    return <Navigate to="/auth/login" replace />;
  }

  if (status.isPending) {
    return (
      <div role="status" aria-label="Loading account status" className="space-y-4">
        <Skeleton className="h-7 w-full" />
        <Skeleton className="h-24 w-full" />
        <Skeleton className="h-10 w-full" />
      </div>
    );
  }

  if (status.isError) {
    return (
      <section className="space-y-4 text-center">
        <h1 className="text-xl font-semibold">Account recovery</h1>

        <p role="alert" className="text-sm text-muted-foreground">
          Account status could not be loaded. Your session may have expired.
        </p>

        <Button
          className="w-full"
          disabled={status.isFetching}
          onClick={() => void status.refetch()}
        >
          Try again
        </Button>

        <LogoutButton className="w-full" />
      </section>
    );
  }

  if (status.data.status !== UserStatus.DEACTIVATED) {
    return <Navigate to="/auth/status" replace />;
  }

  return (
    <section className="space-y-6 text-center">
      <div className="mx-auto flex size-16 items-center justify-center rounded-full bg-muted">
        <UserRound className="size-8 text-muted-foreground" />
      </div>
      <div className="space-y-2">
        <h1 className="text-2xl font-semibold">Your account is deactivated.</h1>
        <p className="text-muted-foreground">
          Your profile and preferences have been preserved. Reactivate your account to continue
          using StageGate.
        </p>
      </div>
      <AccountRecoveryStatus
        status={status.data.sessionRevocation.status}
        refreshing={status.isFetching}
        onRefresh={() => void status.refetch()}
      />
      <Button
        className="w-full"
        disabled={!status.data.canReactivate || reactivate.isPending}
        onClick={startReactivation}
      >
        {reactivate.isPending ? 'Reactivating...' : 'Reactivate account'}
      </Button>
      <LogoutButton className="w-full" />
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
        onConfirmed={executeReactivation}
      />
    </section>
  );
};
