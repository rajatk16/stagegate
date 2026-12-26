import { useState, type SubmitEvent } from 'react';
import { toast } from 'sonner';

import { EmailChangeStatus } from '@stagegate/contracts';

import {
  Badge,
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
  AuthErrorAlert,
  firebaseAuthService,
  newPasswordSchema,
  RecentAuthenticationDialog,
  useAuth,
  useAuthSession,
  useAuthStore,
} from '@/features/auth';

import { useAccountEmailStatus, useSensitiveAccountAction } from '../hooks';
import { assertAccountOperationCurrent } from '../utils';

export const ConnectedProvidersCard = () => {
  const { identity } = useAuth();
  const session = useAuthSession();
  const action = useSensitiveAccountAction();
  const emailStatus = useAccountEmailStatus();

  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [validationError, setValidationError] = useState<string | null>(null);
  const hasGoogle = identity?.providers.includes('google.com') ?? false;
  const hasPassword = identity?.providers.includes('password') ?? false;
  const change = emailStatus.data?.change;

  const linkingAvailable =
    emailStatus.isSuccess && (!change || change.status === EmailChangeStatus.COMPLETED);

  const connectGoogle = () => {
    action.begin(async (operation) => {
      assertAccountOperationCurrent(operation, session);

      await firebaseAuthService.linkGoogle();

      assertAccountOperationCurrent(operation, session);

      await session.refreshSession({
        allowActivation: false,
      });

      const state = useAuthStore.getState().state;

      if (
        state.status === 'AUTHENTICATED' &&
        state.identity.uid === operation.uid &&
        session.getGeneration() === operation.generation
      ) {
        toast.success('Google sign-in connected.');
      }
    });
  };

  const connectPassword = (event: SubmitEvent<HTMLFormElement>) => {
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
      assertAccountOperationCurrent(operation, session);

      await firebaseAuthService.linkPassword(parsed.data);

      assertAccountOperationCurrent(operation, session);

      await session.refreshSession({
        allowActivation: false,
      });

      const state = useAuthStore.getState().state;

      if (
        state.status === 'AUTHENTICATED' &&
        state.identity.uid === operation.uid &&
        session.getGeneration() === operation.generation
      ) {
        toast.success('Password sign-in connected.');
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
        <CardTitle>Sign-in methods</CardTitle>

        <CardDescription>
          Manage the authentication methods connected to your account.
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-6">
        <AuthErrorAlert message={validationError ?? action.error} />

        {!linkingAvailable && (
          <p className="text-sm text-muted-foreground">
            New sign-in methods cannot be connected until pending email changes have been resolved
            and account status is available.
          </p>
        )}

        <div className="space-y-3">
          <div className="flex items-center justify-between gap-4">
            <p className="font-medium">Google</p>

            <Badge variant="outline">{hasGoogle ? 'Connected' : 'Not connected'}</Badge>
          </div>

          {!hasGoogle && (
            <Button
              type="button"
              variant="outline"
              disabled={action.busy || !linkingAvailable}
              onClick={connectGoogle}
            >
              Connect Google
            </Button>
          )}
        </div>

        <div className="space-y-3 border-t pt-5">
          <div className="flex items-center justify-between gap-4">
            <p className="font-medium">Email and password</p>

            <Badge variant="outline">{hasPassword ? 'Connected' : 'Not connected'}</Badge>
          </div>

          {!hasPassword && linkingAvailable && (
            <form onSubmit={connectPassword} className="space-y-3">
              <Label htmlFor="link-password">Create password</Label>

              <Input
                id="link-password"
                type="password"
                autoComplete="new-password"
                minLength={12}
                maxLength={128}
                required
                disabled={action.busy}
                value={password}
                onChange={(event) => {
                  setPassword(event.target.value);
                }}
              />

              <Label htmlFor="link-confirm-password">Confirm password</Label>

              <Input
                id="link-confirm-password"
                type="password"
                autoComplete="new-password"
                maxLength={128}
                required
                disabled={action.busy}
                value={confirmation}
                onChange={(event) => {
                  setConfirmation(event.target.value);
                }}
              />

              <Button type="submit" disabled={action.busy || !password || !confirmation}>
                Connect password sign-in
              </Button>
            </form>
          )}
        </div>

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
