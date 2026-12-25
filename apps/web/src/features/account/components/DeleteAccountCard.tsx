import { Trash2 } from 'lucide-react';
import { useRef, useState } from 'react';
import { useNavigate } from 'react-router';
import { toast } from 'sonner';

import { paths } from '@/app/router/paths';
import { Button, Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui';
import { normalizeAuthError, RecentAuthenticationDialog, useAuthSession } from '@/features/auth';

import { requestAccountDeletion } from '../lib';
import { captureAccountOperationSession, isAccountOperationCurrent } from '../utils';

import { DeleteAccountDialog } from './DeleteAccountDialog';

import type { AccountOperationSession } from '../types';

export const DeleteAccountCard = () => {
  const navigate = useNavigate();
  const session = useAuthSession();

  const [confirmOpen, setConfirmOpen] = useState(false);
  const [reauthOpen, setReauthOpen] = useState(false);
  const [pending, setPending] = useState(false);

  const operationRef = useRef<AccountOperationSession | null>(null);
  const submittingRef = useRef(false);

  const beginReauthentication = () => {
    try {
      operationRef.current = captureAccountOperationSession(session);

      setConfirmOpen(false);
      setReauthOpen(true);
    } catch (error) {
      toast.error(normalizeAuthError(error).message);
    }
  };

  const execute = async () => {
    const operation = operationRef.current;

    if (!operation || submittingRef.current) {
      return;
    }

    submittingRef.current = true;
    setPending(true);

    let accepted = false;

    try {
      await requestAccountDeletion(operation, session);

      accepted = true;

      if (!isAccountOperationCurrent(operation, session)) {
        return;
      }

      await session.logout();

      await navigate(paths.auth.deletionAccepted, { replace: true });
    } catch {
      if (!isAccountOperationCurrent(operation, session)) {
        return;
      }

      if (accepted) {
        toast.error('Deletion was accepted. Your account is no longer accessible.');

        await session.refreshSession().catch(() => undefined);

        await navigate(paths.auth.deletionAccepted, { replace: true });

        return;
      }

      toast.error('Deletion could not be confirmed. Your request may already have been accepted.');

      await session.refreshSession().catch(() => undefined);
    } finally {
      operationRef.current = null;
      submittingRef.current = false;
      setPending(false);
      setReauthOpen(false);
    }
  };

  return (
    <Card className="border-destructive/40">
      <CardHeader>
        <CardTitle>Permanently delete account.</CardTitle>
        <CardDescription>
          Permanently remove your StageGate account and associated personal data.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <p className="text-sm text-muted-foreground">
          Unlike deactivation, permanent deletion cannot be reversed.
        </p>
        <Button
          variant="destructive"
          disabled={pending}
          onClick={() => {
            setConfirmOpen(true);
          }}
        >
          <Trash2 className="mr-2 size-4" />
          {pending ? 'Submitting...' : 'Delete account'}
        </Button>
        <DeleteAccountDialog
          open={confirmOpen}
          onOpenChange={setConfirmOpen}
          onConfirmed={beginReauthentication}
          pending={pending}
        />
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
