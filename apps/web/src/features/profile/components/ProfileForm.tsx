import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';

import { Button, Input, Label } from '@/components/ui';
import { normalizeAuthError } from '@/features/auth';

import { useUpdateUserProfile } from '../hooks';
import { profileSchema } from '../schemas';

import type { ProfileFormValues } from '../schemas';
import type { UserProfile } from '@stagegate/contracts';

interface Props {
  profile: UserProfile;
  disabled?: boolean;
  onDirtyChange: (dirty: boolean) => void;
  onPendingChange: (pending: boolean) => void;
}

export const ProfileForm = ({ profile, disabled, onDirtyChange, onPendingChange }: Props) => {
  const mutation = useUpdateUserProfile(profile.userId);

  const [error, setError] = useState<string>();

  const baselineVersion = useRef(profile.version);

  const form = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      displayName: profile.displayName,
    },
  });

  const { isDirty, errors } = form.formState;

  useEffect(() => {
    onDirtyChange(isDirty);
  }, [isDirty, onDirtyChange]);

  useEffect(() => {
    onPendingChange(mutation.isPending);
  }, [mutation.isPending, onPendingChange]);

  useEffect(() => {
    if (!isDirty && !mutation.isPending) {
      form.reset({
        displayName: profile.displayName,
      });

      baselineVersion.current = profile.version;
    }
  }, [profile.displayName, profile.version, isDirty, mutation.isPending, form]);

  const submit = form.handleSubmit(async (values) => {
    setError(undefined);

    try {
      const updated = await mutation.mutateAsync({
        ...values,
        expectedVersion: baselineVersion.current,
      });

      baselineVersion.current = updated.version;

      form.reset({
        displayName: updated.displayName,
      });
    } catch (error) {
      setError(normalizeAuthError(error).message);
    }
  });

  return (
    <form onSubmit={(event) => void submit(event)} className="space-y-6">
      <fieldset disabled={disabled ?? mutation.isPending} className="space-y-5">
        <div className="space-y-2">
          <Label htmlFor="displayName">Display Name</Label>
          <Input
            id="displayName"
            autoComplete="name"
            aria-invalid={Boolean(errors.displayName)}
            aria-describedby="display-name-error"
            {...form.register('displayName')}
          />
          {errors.displayName && (
            <p id="display-name-error" role="alert" className="text-sm text-destructive">
              {errors.displayName.message}
            </p>
          )}
        </div>
        <div className="space-y-2">
          <Label htmlFor="profile-email">Email Address</Label>
          <Input id="profile-email" value={profile.email} readOnly className="bg-muted" />
          <p className="text-sm text-muted-foreground">
            Your email address is managed through your account.
          </p>
        </div>
        {error && (
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
        )}
        <div className="flex justify-end gap-2">
          <Button
            type="button"
            variant="outline"
            disabled={!isDirty}
            onClick={() => {
              form.reset({
                displayName: profile.displayName,
              });
              baselineVersion.current = profile.version;
              setError(undefined);
            }}
          >
            Discard Changes
          </Button>
          <Button type="submit" disabled={!isDirty}>
            {mutation.isPending ? 'Saving...' : 'Save changes'}
          </Button>
        </div>
      </fieldset>
    </form>
  );
};
