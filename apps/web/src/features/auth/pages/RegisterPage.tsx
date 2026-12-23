import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { Link, useLocation } from 'react-router';

import { Button, Separator } from '@/components/ui';

import { AuthCard, AuthErrorAlert, AuthField } from '../components';
import { useAuthAction } from '../hooks';
import { AUTH_ROUTES } from '../lib';
import { registerSchema } from '../schemas';
import { firebaseAuthService } from '../services';

import type { RegisterFormValues } from '../schemas';

export const RegisterPage = () => {
  const location = useLocation();
  const navigationState: unknown = location.state;

  const action = useAuthAction();

  const form = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      displayName: '',
      email: '',
      password: '',
      confirmPassword: '',
    },
  });

  const onSubmit = form.handleSubmit(async (values) => {
    await action.run(() =>
      firebaseAuthService.registerWithPassword(values.email, values.password, values.displayName),
    );
  });

  return (
    <AuthCard
      title="Create your account"
      description="Get started with StageGate."
      footer={
        <p>
          Already have an account?{' '}
          <Link
            to={AUTH_ROUTES.LOGIN}
            state={navigationState}
            className="font-medium underline underline-offset-4"
          >
            Sign in
          </Link>
        </p>
      }
    >
      <div className="space-y-6">
        <AuthErrorAlert message={action.error} />

        <Button
          type="button"
          variant="outline"
          className="w-full"
          disabled={action.pending}
          onClick={() => void action.run(() => firebaseAuthService.loginWithGoogle())}
        >
          Continue with Google
        </Button>
        <Separator />

        <form className="space-y-4" onSubmit={(event) => void onSubmit(event)} noValidate>
          <AuthField
            label="Full name"
            autoComplete="name"
            disabled={action.pending}
            error={form.formState.errors.displayName?.message}
            {...form.register('displayName')}
          />

          <AuthField
            label="Email address"
            type="email"
            autoComplete="email"
            disabled={action.pending}
            error={form.formState.errors.email?.message}
            {...form.register('email')}
          />

          <AuthField
            label="Password"
            type="password"
            autoComplete="new-password"
            disabled={action.pending}
            error={form.formState.errors.password?.message}
            {...form.register('password')}
          />

          <p className="text-xs text-muted-foreground">Use at least 12 characters.</p>

          <AuthField
            label="Confirm password"
            type="password"
            autoComplete="new-password"
            disabled={action.pending}
            error={form.formState.errors.confirmPassword?.message}
            {...form.register('confirmPassword')}
          />

          <Button type="submit" className="w-full" disabled={action.pending}>
            {action.pending ? 'Creating account...' : 'Create account'}
          </Button>
        </form>
      </div>
    </AuthCard>
  );
};
