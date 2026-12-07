import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useSearchParams } from 'react-router';

import { Button } from '@/components/ui';

import { AuthCard, AuthErrorAlert, AuthField, AuthLoading } from '../components';
import { useAuthAction } from '../hooks';
import { AUTH_ROUTES, normalizeAuthError } from '../lib';
import { resetPasswordSchema } from '../schemas';
import { firebaseAuthService } from '../services';

import type { ResetPasswordFormValues } from '../schemas';

type ResetState =
  | {
      status: 'CHECKING';
    }
  | {
      status: 'READY';
    }
  | {
      status: 'SUCCESS';
    }
  | {
      status: 'INVALID';
      message: string;
    };

export const ResetPasswordPage = () => {
  const [params] = useSearchParams();

  const code = params.get('oobCode');

  const action = useAuthAction();

  const [state, setState] = useState<ResetState>({
    status: 'CHECKING',
  });

  const form = useForm<ResetPasswordFormValues>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: {
      password: '',
      confirmPassword: '',
    },
  });

  useEffect(() => {
    let active = true;

    setState({
      status: 'CHECKING',
    });

    if (!code) {
      setState({
        status: 'INVALID',
        message: 'The reset link is incomplete.',
      });
      return;
    }

    void firebaseAuthService
      .validatePasswordResetCode(code)
      .then(() => {
        if (active) {
          setState({ status: 'READY' });
        }
      })
      .catch((error: unknown) => {
        if (active) {
          setState({
            status: 'INVALID',
            message: normalizeAuthError(error).message,
          });
        }
      });

    return () => {
      active = false;
    };
  }, [code]);

  const onSubmit = form.handleSubmit(async ({ password }) => {
    if (!code || state.status !== 'READY') {
      return;
    }

    const success = await action.run(() => firebaseAuthService.resetPassword(code, password));

    if (success) {
      form.reset();

      setState({ status: 'SUCCESS' });
    }
  });

  if (state.status === 'CHECKING') {
    return <AuthLoading message="Validating password reset link..." />;
  }

  return (
    <AuthCard
      title={state.status === 'SUCCESS' ? 'Password updated' : 'Choose a new password'}
      description={
        state.status === 'SUCCESS'
          ? 'You can now sign in with your new password'
          : 'Choose a secure password for your account.'
      }
      footer={
        <Link to={AUTH_ROUTES.LOGIN} replace className="underline underline-offset-4">
          Continue to sign in
        </Link>
      }
    >
      {state.status === 'INVALID' && (
        <div className="space-y-4">
          <AuthErrorAlert message={state.message} />

          <Button asChild className="w-full">
            <Link to={AUTH_ROUTES.FORGOT_PASSWORD}>Request a new reset link</Link>
          </Button>
        </div>
      )}
      {state.status === 'READY' && (
        <form onSubmit={(event) => void onSubmit(event)} className="space-y-4" noValidate>
          <AuthErrorAlert message={action.error} />

          <AuthField
            label="New password"
            type="password"
            autoComplete="new-password"
            disabled={action.pending}
            error={form.formState.errors.password?.message}
            {...form.register('password')}
          />

          <AuthField
            label="Confirm password"
            type="password"
            autoComplete="new-password"
            disabled={action.pending}
            error={form.formState.errors.confirmPassword?.message}
            {...form.register('confirmPassword')}
          />

          <Button type="submit" className="w-full" disabled={action.pending}>
            {action.pending ? 'Updating password...' : 'Reset password'}
          </Button>
        </form>
      )}
    </AuthCard>
  );
};
