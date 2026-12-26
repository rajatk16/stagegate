import { useState, type SubmitEvent } from 'react';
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
} from '@/components/ui';
import {
  AuthClientError,
  AuthErrorAlert,
  firebaseAuthService,
  newPasswordSchema,
  RecentAuthenticationDialog,
  useAuth,
  useAuthSession,
} from '@/features/auth';

import { useSensitiveAccountAction } from '../hooks';
import { changeAccountPassword } from '../lib';
import { isAccountOperationCurrent } from '../utils';

export const ChangePasswordCard = () => {
  const { identity } = useAuth();
  const session = useAuthSession();

  const action = useSensitiveAccountAction();

  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [validationError, setValidationError] = useState<string | null>(null);

  const hasPassword = identity?.providers.includes('password') ?? false;

  const submit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();

    const parsed = newPasswordSchema.safeParse(password);

    if (!parsed.success) {
      setValidationError(parsed.error.issues[0]?.message ?? 'Choose a valid password.');

      return;
    }

    if (password !== confirmation) {
      setValidationError('Passwords do not match.');

      return;
    }

    setValidationError(null);

    const started = action.begin(async (operation) => {
      await changeAccountPassword(operation, session, parsed.data);

      if (isAccountOperationCurrent(operation, session)) {
        await session.logout();

        toast.success('Password changed. Sign in with your new password.');
      }
    });

    if (started) {
      setPassword('');
      setConfirmation('');
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Password</CardTitle>
        <CardDescription>Update your password and protect access to your account.</CardDescription>
      </CardHeader>

      <CardContent className="space-y-4">
        {!hasPassword ? (
          <p className="text-sm text-muted-foreground">
            Password sign-in is not connected to your account. You can add it from Sign-in methods.
          </p>
        ) : (
          <form className="space-y-4" onSubmit={submit}>
            <AuthErrorAlert message={validationError ?? action.error} />
            <div className="space-y-2">
              <Label htmlFor="account-new-password">New Password</Label>
              <Input
                id="account-new-password"
                type="password"
                autoComplete="new-password"
                minLength={12}
                maxLength={32}
                value={password}
                required
                disabled={action.busy}
                onChange={(event) => {
                  setPassword(event.target.value);
                }}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="account-confirm-password">Confirm new password</Label>
              <Input
                id="account-confirm-password"
                type="password"
                autoComplete="new-password"
                value={confirmation}
                maxLength={128}
                required
                disabled={action.busy}
                onChange={(event) => {
                  setConfirmation(event.target.value);
                }}
              />
            </div>
            <p className="text-xs text-muted-foreground">
              You will need to sign in again after changing your password.
            </p>
            <Button type="submit" disabled={action.busy || !password || !confirmation}>
              Change password
            </Button>
          </form>
        )}
        <Button
          type="button"
          variant="ghost"
          disabled={action.busy || !identity?.email}
          onClick={() => {
            const email = identity?.email;

            if (!email) {
              return;
            }

            action.begin(async (operation) => {
              const currentEmail = operation.principal.email;

              if (!currentEmail || currentEmail.toLowerCase() !== email.toLowerCase()) {
                throw new AuthClientError('AUTH_SESSION_CHANGED');
              }

              await firebaseAuthService.requestPasswordReset(currentEmail);

              toast.success(
                'If password reset is available for this account, a link has been sent.',
              );
            });
          }}
        >
          Send password reset email
        </Button>
        <RecentAuthenticationDialog
          open={action.open}
          assertCurrent={action.assertCurrent}
          onOpenChange={(nextOpen) => {
            if (!nextOpen) {
              close();
            }
          }}
          onConfirmed={action.confirm}
        />
      </CardContent>
    </Card>
  );
};
