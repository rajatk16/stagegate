import { useEffect, useId, useState } from 'react';

import { ACCOUNT_DELETION_CONFIRMATION } from '@stagegate/contracts';

import {
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  Input,
  Label,
} from '@/components/ui';

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirmed: () => void;
  pending: boolean;
}

export const DeleteAccountDialog = (props: Props) => {
  const inputId = useId();

  const [confirmation, setConfirmation] = useState('');

  useEffect(() => {
    if (!props.open) {
      setConfirmation('');
    }
  }, [props.open]);

  const valid = confirmation === ACCOUNT_DELETION_CONFIRMATION;

  return (
    <Dialog
      open={props.open}
      onOpenChange={(next) => {
        if (!props.pending) {
          props.onOpenChange(next);
        }
      }}
    >
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Permanently delete your account?</DialogTitle>
          <DialogDescription>This action cannot be undone.</DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <p className="text-sm">
            Your account access will be removed immediately after your deletion request is accepted.
          </p>
          <ul className="list-disc space-y-1 pl-5 text-sm">
            <li>Your authentication credentials will be deleted.</li>
            <li>Your profile and avatar will be removed.</li>
            <li>Pending email changes will be cleaned up.</li>
            <li>You will not be able to reactivate this account.</li>
          </ul>
          <div className="space-y-2">
            <Label htmlFor={inputId}>Type {ACCOUNT_DELETION_CONFIRMATION} to confirm.</Label>
            <Input
              id={inputId}
              value={confirmation}
              autoComplete="off"
              spellCheck={false}
              disabled={props.pending}
              onChange={(event) => {
                setConfirmation(event.target.value);
              }}
            />
          </div>
        </div>
        <DialogFooter>
          <Button
            type="button"
            variant="destructive"
            disabled={!valid || props.pending}
            onClick={props.onConfirmed}
          >
            Continue
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
