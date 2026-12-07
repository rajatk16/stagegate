import { MailCheck } from 'lucide-react';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';

import { Button } from '@/components/ui';

import { AuthCard, AuthErrorAlert } from '../components';
import { useAuth, useAuthAction, useAuthSession } from '../hooks';
import { firebaseAuthService } from '../services';

const RESEND_COOLDOWN_SECONDS = 60;

export const VerifyEmailPage = () => {
  const { identity } = useAuth();

  const session = useAuthSession();

  const action = useAuthAction();

  const [resendAt, setResendAt] = useState(0);

  const [now, setNow] = useState(Date.now());

  const remaining = Math.max(0, Math.ceil((resendAt - now) / 1000));

  useEffect(() => {
    if (!resendAt) {
      return;
    }

    const interval = window.setInterval(() => {
      setNow(Date.now());
    }, 1000);

    return () => {
      window.clearInterval(interval);
    };
  }, [resendAt]);

  const resend = async () => {
    if (remaining > 0) {
      return;
    }

    const success = await action.run(() => firebaseAuthService.resendVerification());

    if (success) {
      const timestamp = Date.now();

      setNow(timestamp);

      setResendAt(timestamp + RESEND_COOLDOWN_SECONDS * 1000);

      toast.success('Verification email requested.');
    }
  };

  return (
    <AuthCard
      title="Verify your email"
      description="Confirm your email address to activate your StageGate account."
    >
      <div className="space-y-5">
        <MailCheck className="mx-auto size-12 text-primary" aria-hidden="true" />

        <p className="text-center text-sm">Check your inbox for a verification link.</p>

        <p className="text-center font-medium break-all">{identity?.email}</p>

        <AuthErrorAlert message={action.error} />

        <Button
          className="w-full"
          disabled={action.pending}
          onClick={() => void action.run(() => session.refreshSession())}
        >
          I&apos;ve verified my email
        </Button>

        <Button
          variant="outline"
          className="w-full"
          disabled={action.pending || remaining > 0}
          onClick={() => void resend()}
        >
          {remaining > 0 ? `Resend in ${remaining.toString()}s` : 'Resend verification email'}
        </Button>

        <Button
          variant="ghost"
          className="w-full"
          disabled={action.pending}
          onClick={() => void action.run(() => session.logout())}
        >
          Sign out
        </Button>
      </div>
    </AuthCard>
  );
};
