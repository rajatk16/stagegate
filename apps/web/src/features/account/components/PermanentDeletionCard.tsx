import { useState } from 'react';
import { useNavigate } from 'react-router';

import { ACCOUNT_DELETION_CONFIRMATION } from '@stagegate/contracts';

import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  Input,
  Label,
} from '@/components/ui';
import { AuthErrorAlert, RecentAuthenticationDialog, useAuthSession } from '@/features/auth';

import { accountDeletionApi } from '../api';
import { useSensitiveAccountAction } from '../hooks';
import { ACCOUNT_RECOVERY_ROUTES } from '../lib';
import { getAccountOperationToken, isAccountOperationCurrent } from '../utils';

interface Props {
  canDelete: boolean;
  hasPendingEmailChange?: boolean;
}

export const PermanentDeletionCard = ({ hasPendingEmailChange = false, ...props }: Props) => {
  const session = useAuthSession();
  const navigate = useNavigate();
  const action = useSensitiveAccountAction();

  const [confirmOpen, setConfirmOpen] = useState(false);
  const [confirmation, setConfirmation] = useState('');

  const beginDeletion = () => {
    if (!props.canDelete || confirmation !== ACCOUNT_DELETION_CONFIRMATION) {
      return;
    }

    const started = action.begin(async (operation) => {
      const token = await getAccountOperationToken(operation, session);

      await accountDeletionApi.request(
        {
          confirmation: ACCOUNT_DELETION_CONFIRMATION,
        },
        token,
      );

      if (!isAccountOperationCurrent(operation, session)) {
        return;
      }

      const logoutTask = session.logout();

      void navigate(ACCOUNT_RECOVERY_ROUTES.DELETION_ACCEPTED, {
        replace: true,
        state: {
          accepted: true,
        },
      });

      await logoutTask;
    });

    if (started) {
      setConfirmOpen(false);
      setConfirmation('');
    }
  };

  return (
    <Card className="border-destructive/60">
      <CardHeader>
        <CardTitle className="text-destructive">Permanent account deletion</CardTitle>

        <CardDescription>
          Permanently delete your StageGate account. This operation cannot be undone once accepted.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <ul className="list-disc space-y-2 pl-5 text-sm text-muted-foreground">
          <li>Access to your StageGate account will be disabled.</li>

          <li>
            Your authentication identity and associated personal account data will be processed for
            deletion.
          </li>

          <li>Your existing sessions will no longer provide account access.</li>

          <li>Background deletion may take some time.</li>
        </ul>

        {hasPendingEmailChange && (
          <div
            role="status"
            className="rounded-lg border border-amber-500/40 bg-amber-500/5 p-3 text-sm"
          >
            An email change is pending. The server will handle its reservations and identity cleanup
            as part of permanent deletion. Do not complete the pending email change after requesting
            deletion.
          </div>
        )}

        {!props.canDelete && (
          <p className="text-sm text-muted-foreground">
            Permanent deletion is not currently available for this account state.
          </p>
        )}

        <AuthErrorAlert message={action.error} />

        <Button
          type="button"
          variant="destructive"
          disabled={!props.canDelete || action.busy}
          onClick={() => {
            setConfirmation('');
            setConfirmOpen(true);
          }}
        >
          Delete account permanently
        </Button>

        <Dialog
          open={confirmOpen}
          onOpenChange={(open) => {
            setConfirmOpen(open);

            if (!open) {
              setConfirmation('');
            }
          }}
        >
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Permanently delete your account?</DialogTitle>

              <DialogDescription>
                You cannot reactivate this account after a permanent deletion request has been
                accepted.
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4">
              <div className="rounded-md border border-destructive/40 p-3 text-sm">
                This operation is irreversible. Deactivation is the alternative if you only want to
                stop using StageGate temporarily.
              </div>

              <Label htmlFor="delete-confirmation">
                Type {ACCOUNT_DELETION_CONFIRMATION} to continue.
              </Label>

              <Input
                id="delete-confirmation"
                value={confirmation}
                autoComplete="off"
                spellCheck={false}
                onChange={(event) => {
                  setConfirmation(event.target.value);
                }}
              />

              <div className="flex justify-end gap-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setConfirmOpen(false);
                  }}
                >
                  Cancel
                </Button>

                <Button
                  type="button"
                  variant="destructive"
                  disabled={!props.canDelete || confirmation !== ACCOUNT_DELETION_CONFIRMATION}
                  onClick={beginDeletion}
                >
                  Confirm deletion
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>

        <RecentAuthenticationDialog
          open={action.open}
          assertCurrent={action.assertCurrent}
          onOpenChange={(open) => {
            if (!open) {
              action.close();
            }
          }}
          onConfirmed={action.confirm}
        />
      </CardContent>
    </Card>
  );
};
