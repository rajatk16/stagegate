import { useState } from 'react';
import { toast } from 'sonner';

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

import { accountApi } from '../api';
import { useAccountDetails, useSensitiveAccountAction } from '../hooks';
import { getAccountOperationToken, isAccountOperationCurrent } from '../utils';

const CONFIRMATION = 'DEACTIVATE';

interface Props {
  disabled?: boolean;
}

export const DeactivateAccountCard = (props: Props) => {
  const session = useAuthSession();
  const account = useAccountDetails();
  const action = useSensitiveAccountAction();

  const [confirmOpen, setConfirmOpen] = useState(false);
  const [confirmation, setConfirmation] = useState('');

  const expectedVersion = account.data?.version;
  const disabled = props.disabled === true || expectedVersion === undefined || action.busy;

  const beginDeactivation = () => {
    if (confirmation !== CONFIRMATION || disabled) {
      return;
    }

    const started = action.begin(async (operation) => {
      const token = await getAccountOperationToken(operation, session);

      await accountApi.deactivate(
        {
          confirmation: CONFIRMATION,
          expectedVersion,
        },
        token,
      );

      if (isAccountOperationCurrent(operation, session)) {
        await session.logout();

        toast.success('Account deactivated.');
      }
    });

    if (started) {
      setConfirmOpen(false);
      setConfirmation('');
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Deactivate account</CardTitle>
        <CardDescription>Temporarily disable access to your StageGate account.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <ul className="list-disc space-y-2 pl-5 text-sm text-muted-foreground">
          <li>Your existing profile data is retained.</li>

          <li>Existing sessions will be invalidated.</li>

          <li>You can request reactivation by signing in again.</li>
        </ul>

        {props.disabled && (
          <p className="text-sm text-muted-foreground">
            Deactivation is unavailable while account status or pending credential changes require
            resolution.
          </p>
        )}

        <AuthErrorAlert message={action.error} />

        <Button
          type="button"
          variant="outline"
          disabled={disabled}
          onClick={() => {
            setConfirmation('');
            setConfirmOpen(true);
          }}
        >
          Deactivate account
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
              <DialogTitle>Deactivate your account?</DialogTitle>

              <DialogDescription>
                You will lose access to StageGate until your account is reactivated.
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4">
              <Label htmlFor="deactivate-confirmation">Type DEACTIVATE to continue.</Label>

              <Input
                id="deactivate-confirmation"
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
                  disabled={confirmation !== CONFIRMATION || disabled}
                  onClick={beginDeactivation}
                >
                  Continue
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
