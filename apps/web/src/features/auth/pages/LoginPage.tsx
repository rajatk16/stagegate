import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { Link, useLocation } from 'react-router';

import { Button, Separator } from '@/components/ui';

import { AuthCard, AuthErrorAlert, AuthField } from '../components';
import { useAuthAction } from '../hooks';
import { AUTH_ROUTES } from '../lib';
import { loginSchema, type LoginFormValues } from '../schemas';
import { firebaseAuthService } from '../services';

export const LoginPage = () => {
  const location = useLocation();
  const navigationState: unknown = location.state;

  const action = useAuthAction();

  const form = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  });

  const onSubmit = form.handleSubmit(async (values) => {
    await action.run(() => firebaseAuthService.loginWithPassword(values.email, values.password));
  });

  return (
    <AuthCard
      title="Welcome back"
      description="Sign in to your StageGate account"
      footer={
        <p>
          Don&apos;t have an account?{' '}
          <Link
            to={AUTH_ROUTES.REGISTER}
            state={navigationState}
            className="font-medium underline underline-offset-4"
          >
            Create account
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

        <div className="flex items-center gap-3">
          <Separator className="flex-1" />

          <span className="text-xs text-muted-foreground">OR CONTINUTE WITH EMAIL</span>

          <Separator className="flex-1" />
        </div>

        <form onSubmit={(event) => void onSubmit(event)} className="space-y-4" noValidate>
          <AuthField
            label="Email address"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            disabled={action.pending}
            error={form.formState.errors.email?.message}
            {...form.register('email')}
          />
          <AuthField
            label="Password"
            type="password"
            autoComplete="current-password"
            disabled={action.pending}
            error={form.formState.errors.password?.message}
            {...form.register('password')}
          />

          <div className="text-right">
            <Link to={AUTH_ROUTES.FORGOT_PASSWORD} className="text-sm underline underline-offset-4">
              Forgot password?
            </Link>
          </div>
          <Button type="submit" className="w-full" disabled={action.pending}>
            {action.pending ? 'Signing in...' : 'Sign in'}
          </Button>
        </form>
      </div>
    </AuthCard>
  );
};
