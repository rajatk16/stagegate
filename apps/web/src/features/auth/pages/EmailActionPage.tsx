import {
  applyActionCode,
  checkActionCode,
  confirmPasswordReset,
  verifyPasswordResetCode,
} from 'firebase/auth';
import { useEffect, useState, type SubmitEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router';

import { Button, Input, Label } from '@/components/ui';
import { firebaseAuth } from '@/lib';

import { AuthCard, AuthErrorAlert, AuthLoading } from '../components';
import { useAuth, useAuthAction, useAuthSession } from '../hooks';
import { AUTH_ROUTES, AuthClientError } from '../lib';
import { newPasswordSchema } from '../schemas';

type EmailActionMode = 'verifyEmail' | 'verifyAndChangeEmail' | 'recoverEmail' | 'resetPassword';

const MODES: readonly EmailActionMode[] = [
  'verifyEmail',
  'verifyAndChangeEmail',
  'recoverEmail',
  'resetPassword',
];

const EXPECTED_ACTION_OPERATIONS = {
  verifyEmail: 'VERIFY_EMAIL',
  verifyAndChangeEmail: 'VERIFY_AND_CHANGE_EMAIL',
  recoverEmail: 'RECOVER_EMAIL',
  resetPassword: 'PASSWORD_RESET',
};

const ACTION_TITLES: Record<EmailActionMode, string> = {
  verifyEmail: 'Verify your email address',
  verifyAndChangeEmail: 'Confirm your new email address',
  recoverEmail: 'Restore your previous email address',
  resetPassword: 'Reset your password',
};

const SUCCESS_MESSAGES: Record<EmailActionMode, string> = {
  verifyEmail: 'Your email address has been verified. Sign in to continue.',
  verifyAndChangeEmail:
    'Firebase has confirmed your new email address. Sign in to complete StageGate account synchronization.',
  recoverEmail:
    'Firebase has restored your previous email address. Reset your password if you suspect unauthorized access, then sign in to complete account recovery.',
  resetPassword: 'Your password has been reset. Sign in with your new password.',
};

interface ActionLink {
  mode: EmailActionMode;
  code: string;
}

interface Props {
  forceMode?: EmailActionMode;
}

const parseActionLink = (search: string, forceMode?: EmailActionMode): ActionLink | null => {
  const params = new URLSearchParams(search);

  if (
    params.getAll('oobCode').length !== 1 ||
    params.getAll('mode').length > 1 ||
    params.getAll('apiKey').length > 1
  ) {
    return null;
  }

  const code = params.get('oobCode');

  const suppliedMode = params.get('mode');

  const mode = forceMode ?? suppliedMode;

  const apiKey = params.get('apiKey');

  if (!code || code.length > 4096 || !mode || !MODES.includes(mode as EmailActionMode)) {
    return null;
  }

  if (forceMode && suppliedMode && forceMode !== suppliedMode) {
    return null;
  }

  if (apiKey && apiKey !== firebaseAuth.app.options.apiKey) {
    return null;
  }

  return {
    mode: mode as EmailActionMode,
    code,
  };
};

export const EmailActionPage = (props: Props) => {
  const location = useLocation();
  const navigate = useNavigate();
  const session = useAuthSession();
  const { isLoading } = useAuth();
  const action = useAuthAction();

  const [actionLink, setActionLink] = useState<ActionLink | null>(() =>
    parseActionLink(location.search, props.forceMode),
  );
  const [completedMode, setCompletedMode] = useState<EmailActionMode | null>(null);
  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [validationError, setValidationError] = useState<string | null>(null);

  useEffect(() => {
    if (location.search || location.hash) {
      void navigate(
        {
          pathname: location.pathname,
          search: '',
          hash: '',
        },
        {
          replace: true,
        },
      );
    }
  }, [location.pathname, location.search, location.hash, navigate]);

  const execute = async (resetPassword?: string) => {
    if (!actionLink) {
      return;
    }

    const { mode, code } = actionLink;

    const principal = firebaseAuth.currentUser;

    const generation = session.getGeneration();

    const success = await action.run(async () => {
      if (mode === 'resetPassword') {
        if (!resetPassword) {
          throw new Error('Password is required.');
        }

        await verifyPasswordResetCode(firebaseAuth, code);
      } else {
        const info = await checkActionCode(firebaseAuth, code);

        if (info.operation !== EXPECTED_ACTION_OPERATIONS[mode]) {
          throw new AuthClientError('auth/invalid-action-code');
        }
      }

      if (firebaseAuth.currentUser !== principal || session.getGeneration() !== generation) {
        throw new AuthClientError('AUTH_SESSION_CHANGED');
      }

      if (principal) {
        await session.logout();
      }

      if (firebaseAuth.currentUser) {
        throw new AuthClientError('AUTH_SESSION_CHANGED');
      }

      if (mode === 'resetPassword') {
        if (!resetPassword) {
          throw new Error('Password is required.');
        }

        await confirmPasswordReset(firebaseAuth, code, resetPassword);
      } else {
        await applyActionCode(firebaseAuth, code);
      }
    });

    if (success) {
      setCompletedMode(mode);

      setActionLink(null);

      setPassword('');
      setConfirmation('');
    }
  };

  const submitReset = (event: SubmitEvent<HTMLFormElement>) => {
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

    setPassword('');
    setConfirmation('');

    void execute(parsed.data);
  };

  if (isLoading && !action.pending) {
    return <AuthLoading />;
  }

  if (completedMode) {
    return (
      <AuthCard title="Account action completed" description={SUCCESS_MESSAGES[completedMode]}>
        <div className="space-y-4">
          <Button asChild className="w-full">
            <Link to={AUTH_ROUTES.LOGIN} replace>
              Continue to sign in
            </Link>
          </Button>

          {completedMode === 'recoverEmail' && (
            <Button asChild variant="outline" className="w-full">
              <Link to={AUTH_ROUTES.FORGOT_PASSWORD}>Reset password</Link>
            </Button>
          )}
        </div>
      </AuthCard>
    );
  }

  if (!actionLink) {
    return (
      <AuthCard
        title="Invalid or incomplete link"
        description="Open the original account action link or request a new one."
      >
        <Button asChild className="w-full">
          <Link to={AUTH_ROUTES.LOGIN} replace>
            Return to sign in
          </Link>
        </Button>
      </AuthCard>
    );
  }

  return (
    <AuthCard
      title={ACTION_TITLES[actionLink.mode]}
      description="Confirm the requested action to continue."
    >
      <div className="space-y-4">
        <p className="text-sm text-muted-foreground">
          If another StageGate session is active in this browser, it will be signed out before
          completing this action.
        </p>
        <AuthErrorAlert message={validationError ?? action.error} />
        {actionLink.mode === 'resetPassword' ? (
          <form onSubmit={submitReset} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="reset-account-password">New password</Label>
              <Input
                id="reset-account-password"
                type="password"
                autoComplete="new-password"
                minLength={12}
                maxLength={128}
                value={password}
                required
                disabled={action.pending}
                onChange={(event) => {
                  setPassword(event.target.value);
                }}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="reset-account-password-confirmation">Confirm new password</Label>

              <Input
                id="reset-account-password-confirmation"
                type="password"
                autoComplete="new-password"
                value={confirmation}
                maxLength={128}
                required
                disabled={action.pending}
                onChange={(event) => {
                  setConfirmation(event.target.value);
                }}
              />
            </div>

            <Button
              type="submit"
              className="w-full"
              disabled={action.pending || !password || !confirmation}
            >
              {action.pending ? 'Resetting password...' : 'Reset password'}
            </Button>
          </form>
        ) : (
          <Button
            type="button"
            className="w-full"
            disabled={action.pending}
            onClick={() => {
              void execute();
            }}
          >
            {action.pending ? 'Confirming...' : 'Confirm action'}
          </Button>
        )}

        <Link to={AUTH_ROUTES.LOGIN} className="block text-center text-sm underline">
          Return to sign in
        </Link>
      </div>
    </AuthCard>
  );
};
