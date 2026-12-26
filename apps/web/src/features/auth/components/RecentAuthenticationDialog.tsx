import { useState, type SubmitEvent } from 'react';

import {
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui';

import { useAuth, useAuthAction } from '../hooks';
import { firebaseAuthService } from '../services';

import { AuthErrorAlert } from './AuthErrorAlert';
import { AuthField } from './AuthField';

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirmed: () => Promise<void>;
  assertCurrent?: () => void;
}

export const RecentAuthenticationDialog = ({
  open,
  onOpenChange,
  onConfirmed,
  assertCurrent,
}: Props) => {
  const { identity } = useAuth();

  const action = useAuthAction();

  const [password, setPassword] = useState('');

  const hasPassword = identity?.providers.includes('password') ?? false;

  const hasGoogle = identity?.providers.includes('google.com') ?? false;

  const confirm = async (method: 'password' | 'google') => {
    const success = await action.run(async () => {
      assertCurrent?.();

      if (method === 'password') {
        await firebaseAuthService.reauthenticateWithPassword(password);
      } else {
        await firebaseAuthService.reauthenticateWithGoogle();
      }

      setPassword('');

      assertCurrent?.();

      await onConfirmed();
    });

    if (success) {
      onOpenChange(false);
    }
  };

  const handlePasswordSubmit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();

    void confirm('password');
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (action.pending) {
          return;
        }

        if (!nextOpen) {
          setPassword('');

          action.clearError();
        }

        onOpenChange(nextOpen);
      }}
    >
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Confirm your identity</DialogTitle>
          <DialogDescription>
            For your security, authenticate again before continuing.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <AuthErrorAlert message={action.error} />

          {hasPassword && (
            <form onSubmit={handlePasswordSubmit} className="space-y-4">
              <AuthField
                label="Current password"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(event) => {
                  setPassword(event.target.value);
                }}
                disabled={action.pending}
                required
              />

              <Button type="submit" className="w-full" disabled={action.pending || !password}>
                Confirm password
              </Button>
            </form>
          )}
          {hasGoogle && (
            <Button
              type="button"
              variant="outline"
              className="w-full"
              disabled={action.pending}
              onClick={() => void confirm('google')}
            >
              Confirm with Google
            </Button>
          )}

          {!hasPassword && !hasGoogle && (
            <p className="text-sm text-muted-foreground">
              No supported reauthentication method is available.
            </p>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};
