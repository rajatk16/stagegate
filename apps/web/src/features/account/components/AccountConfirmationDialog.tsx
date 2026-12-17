import { useEffect, useState } from 'react';

import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  Button,
  Input,
  Label,
} from '@/components/ui';

interface Props {
  open: boolean;
  action: 'DEACTIVATE' | 'DELETE';
  pending?: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => void;
}

export const AccountConfirmationDialog = ({ pending = false, ...props }: Props) => {
  const [confirmation, setConfirmation] = useState('');

  useEffect(() => {
    if (!props.open) {
      setConfirmation('');
    }
  }, [props.open]);

  const deleting = props.action === 'DELETE';

  return (
    <AlertDialog
      open={props.open}
      onOpenChange={(value) => {
        if (!pending) props.onOpenChange(value);
      }}
    >
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>
            {deleting ? 'Permanently delete your account?' : 'Deactivate your account?'}
          </AlertDialogTitle>
          <AlertDialogDescription>
            {deleting
              ? 'Your account will become rermanently inaccessible. This action cannot be undone.'
              : 'You will be signed out and lose access until you reactivate your account.'}
          </AlertDialogDescription>
        </AlertDialogHeader>

        <div className="space-y-2">
          <Label htmlFor="account-confirmation">Type {props.action} to continue</Label>
          <Input
            id="account-confirmation"
            value={confirmation}
            autoComplete="off"
            disabled={pending}
            onChange={(e) => {
              setConfirmation(e.target.value);
            }}
          />
        </div>

        <AlertDialogFooter>
          <AlertDialogCancel disabled={pending}>Cancel</AlertDialogCancel>
          <Button
            variant="destructive"
            disabled={pending || confirmation !== props.action}
            onClick={props.onConfirm}
          >
            {pending ? 'Processing...' : 'Confirm'}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};
