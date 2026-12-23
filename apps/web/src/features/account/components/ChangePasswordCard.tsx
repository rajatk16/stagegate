import { zodResolver } from '@hookform/resolvers/zod';
import { Eye, EyeOff } from 'lucide-react';
import { useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';

import { PASSWORD_POLICY } from '@stagegate/contracts';

import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Input,
  Label,
} from '@/components/ui';
import {
  normalizeAuthError,
  RecentAuthenticationDialog,
  useAuth,
  useAuthSession,
} from '@/features/auth';

import { changeAccountPassword } from '../lib';
import { changePasswordSchema, type ChangePasswordFormValues } from '../schemas';
import { captureAccountOperationSession, isAccountOperationCurrent } from '../utils';

import type { AccountOperationSession } from '../types';

export const ChangePasswordCard = () => {
  const { identity } = useAuth();
  const session = useAuthSession();

  const [visible, setVisible] = useState(false);
  const [reauthOpen, setReauthOpen] = useState(false);
  const [pending, setPending] = useState(false);

  const submittingRef = useRef(false);
  const operationRef = useRef<AccountOperationSession | null>(null);

  const form = useForm<ChangePasswordFormValues>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: {
      password: '',
      confirmPassword: '',
    },
  });

  const hasPassword = identity?.providers.includes('password');

  const clearCredentials = () => {
    form.reset();

    operationRef.current = null;
    setVisible(false);
  };

  const start = () => {
    try {
      operationRef.current = captureAccountOperationSession(session);

      setReauthOpen(true);
    } catch (error) {
      clearCredentials();

      toast.error(normalizeAuthError(error).message);
    }
  };

  const execute = async () => {
    const operation = operationRef.current;

    if (!operation || submittingRef.current) {
      return;
    }

    submittingRef.current = true;
    setPending(true);

    let changed = false;

    try {
      const values = changePasswordSchema.parse(form.getValues());

      await changeAccountPassword(operation, session, values.password);

      changed = true;

      clearCredentials();

      if (isAccountOperationCurrent(operation, session)) {
        toast.success('Passowrd changed. Sign in again to continue.');

        await session.logout();
      }
    } catch (error) {
      if (isAccountOperationCurrent(operation, session)) {
        toast.error(
          changed
            ? 'Password changed, but sign-out failed. Sign out manually.'
            : normalizeAuthError(error).message,
        );
      }
    } finally {
      clearCredentials();

      submittingRef.current = false;

      setPending(false);
      setReauthOpen(false);
    }
  };

  const handleChangePasswordSubmit = form.handleSubmit(start);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Password</CardTitle>
        <CardDescription>Manage your password sign-in credentials.</CardDescription>
      </CardHeader>

      <CardContent>
        {!hasPassword ? (
          <p className="text-sm text-muted-foreground">
            Your account does not currently use password sign-in. Use the existing linked
            authentication providers section to set up a password.
          </p>
        ) : (
          <form className="space-y-4" onSubmit={(event) => void handleChangePasswordSubmit(event)}>
            <div className="space-y-2">
              <Label htmlFor="new-password">New Password</Label>
              <div className="relative">
                <Input
                  id="new-password"
                  type={visible ? 'text' : 'password'}
                  autoComplete="new-password"
                  className="pr-10"
                  disabled={pending || reauthOpen}
                  aria-invalid={Boolean(form.formState.errors.password)}
                  {...form.register('password')}
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="absolute top-0 right-0"
                  aria-label={visible ? 'Hide password' : 'Show password'}
                  onClick={() => {
                    setVisible((value) => !value);
                  }}
                >
                  {visible ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                </Button>
              </div>

              <p className="text-sm text-muted-foreground">
                Use at least {PASSWORD_POLICY.MIN_LENGTH} characters.
              </p>
              {form.formState.errors.password && (
                <p role="alert" className="text-sm text-destructive">
                  {form.formState.errors.password.message}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="confirm-password">Confirm new password</Label>
              <Input
                id="confirm-password"
                type={visible ? 'text' : 'password'}
                autoComplete="new-password"
                disabled={pending || reauthOpen}
                aria-invalid={Boolean(form.formState.errors.confirmPassword)}
                {...form.register('confirmPassword')}
              />
              {form.formState.errors.confirmPassword && (
                <p role="alert" className="text-sm text-destructive">
                  {form.formState.errors.confirmPassword.message}
                </p>
              )}
            </div>
            <Button type="submit" disabled={pending || reauthOpen || !form.formState.isDirty}>
              {pending ? 'Changing password...' : 'Change password'}
            </Button>
          </form>
        )}
        <RecentAuthenticationDialog
          open={reauthOpen}
          onOpenChange={(open) => {
            if (submittingRef.current) {
              return;
            }

            setReauthOpen(open);

            if (!open) {
              clearCredentials();
            }
          }}
          onConfirmed={execute}
        />
      </CardContent>
    </Card>
  );
};
