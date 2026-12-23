import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link } from 'react-router';

import { Button } from '@/components/ui';

import { AuthCard, AuthErrorAlert, AuthField } from '../components';
import { useAuthAction } from '../hooks';
import { AUTH_ROUTES } from '../lib';
import { forgotPasswordSchema } from '../schemas';
import { firebaseAuthService } from '../services';

import type { ForgotPasswordFormValues } from '../schemas';

export const ForgotPasswordPage = () => {
  const action = useAuthAction();

  const [submitted, setSubmitted] = useState(false);

  const form = useForm<ForgotPasswordFormValues>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: {
      email: '',
    },
  });

  const onSubmit = form.handleSubmit(async ({ email }) => {
    const success = await action.run(() => firebaseAuthService.requestPasswordReset(email));

    if (success) {
      setSubmitted(true);
    }
  });

  return (
    <AuthCard
      title={submitted ? 'Check your inbox' : 'Reset your password'}
      description={
        submitted
          ? 'If an eligible account exists, password reset instructions will be sent to your email.'
          : 'Enter the email associated with your account.'
      }
      footer={
        <Link to={AUTH_ROUTES.LOGIN} className="underline underline-offset-4">
          Back to sign in
        </Link>
      }
    >
      {!submitted && (
        <form onSubmit={(event) => void onSubmit(event)} className="space-y-4" noValidate>
          <AuthErrorAlert message={action.error} />

          <AuthField
            label="Email address"
            type="email"
            autoComplete="email"
            disabled={action.pending}
            error={form.formState.errors.email?.message}
            {...form.register('email')}
          />

          <Button type="submit" className="w-full" disabled={action.pending}>
            {action.pending ? 'Sending...' : 'Send reset link'}
          </Button>
        </form>
      )}
    </AuthCard>
  );
};
