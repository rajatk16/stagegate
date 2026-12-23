import { useState } from 'react';
import { Link, Navigate, useSearchParams } from 'react-router';

import { Button } from '@/components/ui';

import { AuthCard, AuthErrorAlert } from '../components';
import { useAuthAction } from '../hooks';
import { AUTH_ROUTES } from '../lib';
import { firebaseAuthService } from '../services';

export const EmailActionPage = () => {
  const [params] = useSearchParams();

  const mode = params.get('mode');

  const code = params.get('oobCode');

  const action = useAuthAction();

  const [verified, setVerified] = useState(false);

  if (!code) {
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
      oobCode: code,
    });

    return <Navigate to={`${AUTH_ROUTES.RESET_PASSWORD}?${query}`} replace />;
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
    if (!code) {
      return;
    }

    const success = await action.run(() => firebaseAuthService.verifyEmailCode(code));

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
