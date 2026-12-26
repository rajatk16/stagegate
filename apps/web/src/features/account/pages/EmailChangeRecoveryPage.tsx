import { MailCheck } from 'lucide-react';
import { useRef, useState } from 'react';
import { Navigate } from 'react-router';
import { toast } from 'sonner';

import { AccountErrorCode } from '@stagegate/contracts';

import { paths } from '@/app/router/paths';
import { Button, Skeleton } from '@/components/ui';
import {
  isEmailRecoveryErrorCode,
  LogoutButton,
  normalizeAuthError,
  useAuth,
  useAuthSession,
} from '@/features/auth';

import { DeleteAccountCard } from '../components/DeleteAccountCard';
import { useReconcileEmailChange } from '../hooks';
import { captureAccountOperationSession, isAccountOperationCurrent } from '../utils';

export const EmailChangeRecoveryPage = () => {
  const session = useAuthSession();
  const { identity, isLoading, state } = useAuth();
  const reconcile = useReconcileEmailChange();

  const [message, setMessage] = useState<string | null>(null);
  const submittingRef = useRef(false);

  const recover = async () => {
    if (submittingRef.current) {
      return;
    }

    submittingRef.current = true;
    setMessage(null);

    try {
      const operation = captureAccountOperationSession(session);

      const response = await reconcile.mutateAsync(operation);

      if (!isAccountOperationCurrent(operation, session)) {
        return;
      }

      if (response.changed || response.requiresSignIn) {
        toast.success('Account email synchronized. Sign in again.');

        await session.logout();

        return;
      }

      setMessage(
        'Your account email is already synchronized. If verification is still pending, complete the email verification link first.',
      );

      await session.refreshSession({
        allowActivation: false,
      });
    } catch (error) {
      setMessage(normalizeAuthError(error).message);
    } finally {
      submittingRef.current = false;
    }
  };

  if (isLoading) {
    return (
      <div role="status" aria-label="Loading account" className="space-y-4">
        <Skeleton className="mx-auto size-16 rounded-full" />
        <Skeleton className="h-8 w-full" />
        <Skeleton className="h-24 w-full" />
      </div>
    );
  }

  if (!identity) {
    return (
      <Navigate
        to={paths.auth.login}
        state={{
          from: paths.auth.recoverEmail,
        }}
        replace
      />
    );
  }

  if (
    state.status === 'BLOCKED' &&
    state.error.code === AccountErrorCode.ACCOUNT_DELETION_PENDING.toString()
  ) {
    return <Navigate to={paths.auth.deletionAccepted} replace />;
  }

  const hasRestrictedRecoveryIdentity =
    state.status === 'BLOCKED' && isEmailRecoveryErrorCode(state.error.code);

  return (
    <section className="mx-auto w-full max-w-md space-y-6 text-center">
      <div className="mx-auto size-16 items-center justify-center rounded-full bg-muted">
        <MailCheck className="size-8" />
      </div>

      <div className="space-y-2">
        <h1 className="text-2xl font-semibold">Synchronize your email address</h1>

        <p className="text-sm text-muted-foreground">
          If you recently verified a new email address, synchronize your StageGate account to
          continue.
        </p>
      </div>
      {message && (
        <p role="status" className="rounded-lg border p-3 text-sm">
          {message}
        </p>
      )}

      <Button className="w-full" disabled={reconcile.isPending} onClick={() => void recover()}>
        {reconcile.isPending ? 'Synchronizing...' : 'Synchronize account'}
      </Button>
      {hasRestrictedRecoveryIdentity && (
        <div className="text-left">
          <DeleteAccountCard />
        </div>
      )}
      <LogoutButton className="w-full" />
    </section>
  );
};
