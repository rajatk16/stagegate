import { useState } from 'react';
import { toast } from 'sonner';

import { Button, Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui';
import {
  AuthErrorAlert,
  normalizeAuthError,
  RecentAuthenticationDialog,
  useAuthSession,
} from '@/features/auth';

import { useSensitiveAccountAction } from '../hooks';
import { assertAccountOperationCurrent } from '../utils';

export const SessionsCard = () => {
  const session = useAuthSession();
  const action = useSensitiveAccountAction();

  const [signingOut, setSigningOut] = useState(false);
  const [logoutError, setLogoutError] = useState<string | null>(null);

  const signOut = async () => {
    if (signingOut) {
      return;
    }

    setSigningOut(true);
    setLogoutError(null);

    try {
      await session.logout();
    } catch (error) {
      setLogoutError(normalizeAuthError(error).message);
    } finally {
      setSigningOut(false);
    }
  };

  const revokeSessions = () => {
    action.begin(async (operation) => {
      assertAccountOperationCurrent(operation, session);

      await session.revokeAllSessions();

      toast.success('All sessions have been revoked.');
    });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Sessions</CardTitle>
        <CardDescription>Manage your access to StageGate across devices.</CardDescription>
      </CardHeader>

      <CardContent className="space-y-5">
        <AuthErrorAlert message={logoutError ?? action.error} />
        <div className="space-y-2">
          <p className="font-medium">Current device</p>
          <p className="text-sm text-muted-foreground">Sign out of StageGate on this device.</p>
          <Button
            type="button"
            variant="outline"
            disabled={signingOut || action.busy}
            onClick={() => void signOut()}
          >
            {signingOut ? 'Signing out...' : 'Sign out'}
          </Button>
        </div>
        <div className="space-y-2 border-t pt-5">
          <p className="font-medium">All devices</p>
          <p className="text-sm text-muted-foreground">
            Revoke existing sessions and sign out of all devices, including this one.
          </p>
          <Button
            type="button"
            variant="destructive"
            disabled={action.busy || signingOut}
            onClick={revokeSessions}
          >
            Sign out everywhere
          </Button>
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
