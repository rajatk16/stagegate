import { useRef, useState } from 'react';
import { toast } from 'sonner';

import { Button, Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui';
import { firebaseAuth } from '@/lib/firebase';

import { useAuth, useAuthAction, useAuthSession } from '../hooks';
import { AuthClientError } from '../lib';
import { newPasswordSchema } from '../schemas';
import { firebaseAuthService } from '../services';

import { AuthErrorAlert } from './AuthErrorAlert';
import { AuthField } from './AuthField';
import { RecentAuthenticationDialog } from './RecentAuthenticationDialog';

type SecurityOperation = 'LINK_GOOGLE' | 'LINK_PASSWORD' | 'REVOKE_SESSIONS';

export const AccountSecurityActions = () => {
  const { identity, isAuthenticated } = useAuth();

  const sessions = useAuthSession();

  const action = useAuthAction();

  const [operation, setOperation] = useState<SecurityOperation | null>(null);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordError, setPasswordError] = useState<string | null>(null);

  const operationPrincipal = useRef(firebaseAuth.currentUser);

  if (!isAuthenticated || !identity) {
    return null;
  }

  const hasGoogle = identity.providers.includes('google.com');
  const hasPassword = identity.providers.includes('password');

  const begin = (nextOperation: SecurityOperation) => {
    operationPrincipal.current = firebaseAuth.currentUser;

    setOperation(nextOperation);
  };

  const beginPasswordLinking = () => {
    const result = newPasswordSchema.safeParse(newPassword);

    if (!result.success) {
      setPasswordError(result.error.issues[0]?.message ?? 'Choose a valid password');

      return;
    }

    setPasswordError(null);

    begin('LINK_PASSWORD');
  };

  const executeOperation = async () => {
    if (!operationPrincipal.current || firebaseAuth.currentUser !== operationPrincipal.current) {
      throw new AuthClientError('AUTH_SESSION_CHANGED');
    }

    switch (operation) {
      case 'LINK_GOOGLE':
        await firebaseAuthService.linkGoogle();

        await sessions.refreshSession();

        toast.success('Google sign-in linked.');

        break;
      case 'LINK_PASSWORD':
        await firebaseAuthService.linkPassword(newPassword);

        setNewPassword('');
        setConfirmPassword('');

        await sessions.refreshSession();

        toast.success('Password sign-in linked.');

        break;
      case 'REVOKE_SESSIONS':
        await sessions.revokeAllSessions();

        toast.success('All sessions have been revoked.');

        break;
      case null:
        break;
      default:
        throw new Error('No security operation selected.');
    }
  };

  return (
    <>
      <AuthErrorAlert message={action.error} />
      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Sign-in methods</CardTitle>

            <CardDescription>Manage the providers lined to your accounts.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            <div className="items-cetner flex justify-between gap-4">
              <div>
                <p className="font-medium">Google</p>
                <p className="text-sm text-muted-foreground">
                  {hasGoogle ? 'Connected' : 'Not connected'}
                </p>
              </div>

              {!hasGoogle && (
                <Button
                  variant="outline"
                  onClick={() => {
                    begin('LINK_GOOGLE');
                  }}
                >
                  Link Google
                </Button>
              )}
            </div>

            <div className="flex items-center justify-between gap-4">
              <p className="font-medium">Email and Password</p>
              {hasPassword ? (
                <p className="text-sm text-muted-foreground">Connected</p>
              ) : (
                <>
                  <AuthField
                    label="New Password"
                    type="password"
                    autoComplete="new-password"
                    value={newPassword}
                    onChange={(event) => {
                      setNewPassword(event.target.value);
                    }}
                  />
                  <AuthField
                    label="Confirm password"
                    type="password"
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(event) => {
                      setConfirmPassword(event.target.value);
                    }}
                  />
                  <AuthErrorAlert message={passwordError} />

                  <Button variant="outline" onClick={beginPasswordLinking}>
                    Enable password sign-in
                  </Button>
                </>
              )}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Session management</CardTitle>
            <CardDescription>
              Sign out of this browser or revoke your account-wide sessions.
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-3">
            <Button
              variant="outline"
              disabled={action.pending}
              onClick={() => void action.run(() => sessions.logout())}
            >
              Sign out
            </Button>
            <div className="space-y-2">
              <p className="text-sm text-muted-foreground">
                Revoking all sessions requires signing in again on your devices.
              </p>
              <Button
                variant="destructive"
                onClick={() => {
                  begin('REVOKE_SESSIONS');
                }}
              >
                Sign out of all devices
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
      {operation && (
        <RecentAuthenticationDialog
          open
          onOpenChange={(open) => {
            if (!open) {
              setOperation(null);
              setNewPassword('');
              setConfirmPassword('');
            }
          }}
          onConfirmed={executeOperation}
        />
      )}
    </>
  );
};
