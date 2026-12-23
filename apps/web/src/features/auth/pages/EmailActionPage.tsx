import { useState } from 'react';
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router';

import { Button } from '@/components/ui';
import { applyAccountEmailAction, type EmailActionResult } from '@/features/account/lib';

import { AuthCard, AuthErrorAlert } from '../components';
import { useAuthAction } from '../hooks';
import { AUTH_ROUTES } from '../lib';
import { firebaseAuthService } from '../services';

export const EmailActionPage = () => {
  const [params] = useSearchParams();
  const navigate = useNavigate();

  const mode = params.get('mode');

  const oobCode = params.get('oobCode');

  const action = useAuthAction();

  const [verified, setVerified] = useState(false);
  const [emailActionResult, setEmailActionResult] =
    useState<EmailActionResult | null>(null);

  if (emailActionResult) {
    return (
      <AuthCard
        title="Email action complete"
        description={
          emailActionResult === 'EMAIL_CHANGED'
            ? 'Your new email address has been verified. Sign in using your new email address to synchronize your StageGate account.'
            : 'Your Firebase email address has been recovered. Sign in again. If your StageGate account cannot be synchronized, contact support.'
        }
      >
        <Button asChild className="w-full">
          <Link to={AUTH_ROUTES.LOGIN}>Return to sign in</Link>
        </Button>
      </AuthCard>
    );
  }

  if (!oobCode) {
    return (
      <AuthCard title="Invalid link" description="This authentication link is incomplete">
        <Button asChild className="w-full">
          <Link to={AUTH_ROUTES.LOGIN}>Return to sign in</Link>
        </Button>
      </AuthCard>
    );
  }

  if (mode === 'resetPassword') {
    const query = new URLSearchParams({
      oobCode,
    });

    return <Navigate to={`${AUTH_ROUTES.RESET_PASSWORD}?${query}`} replace />;
  }

  if (mode === 'verifyAndChangeEmail' || mode === 'recoverEmail') {
    const applyEmailAction = async () => {
      await action.run(async () => {
        const result = await applyAccountEmailAction(mode, oobCode);

        setEmailActionResult(result);

        const nextParams = new URLSearchParams(params);

        nextParams.delete('oobCode');

        void navigate(
          {
            search: nextParams.toString(),
          },
          { replace: true },
        );
      });
    };

    return (
      <AuthCard
        title="Confirm email action"
        description="Continue to apply this email account action."
      >
        <div className="space-y-4">
          <AuthErrorAlert message={action.error} />
          <Button
            className="w-full"
            disabled={action.pending}
            onClick={() => void applyEmailAction()}
          >
            {action.pending ? 'Processing...' : 'Continue'}
          </Button>
        </div>
      </AuthCard>
    );
  }

  if (mode !== 'verifyEmail') {
    return (
      <AuthCard
        title="Unsupported authentication link"
        description="Request a new link from StageGate."
      >
        <Button className="w-full" asChild>
          <Link to={AUTH_ROUTES.LOGIN}>Return to sign in</Link>
        </Button>
      </AuthCard>
    );
  }

  const verify = async () => {
    if (!oobCode) {
      return;
    }

    const success = await action.run(() => firebaseAuthService.verifyEmailCode(oobCode));

    if (success) {
      setVerified(true);
    }
  };

  return (
    <AuthCard
      title={verified ? 'Email verified' : 'Confirm your email address'}
      description={
        verified
          ? 'Your email has been verified. Continue to StageGate.'
          : 'Confirm your email address to complete verification.'
      }
    >
      <div className="space-y-4">
        <AuthErrorAlert message={action.error} />
        {verified ? (
          <Button asChild className="w-full">
            <Link to={AUTH_ROUTES.VERIFY_EMAIL} replace>
              Continue to StageGate
            </Link>
          </Button>
        ) : (
          <Button className="w-full" disabled={action.pending} onClick={() => void verify()}>
            {action.pending ? 'Verifying...' : 'Verify email'}
          </Button>
        )}
      </div>
    </AuthCard>
  );
};
