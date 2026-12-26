import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';

import {
  UserLanguage,
  UserTheme,
  type NotificationPreferences,
  type UserPreferences,
} from '@stagegate/contracts';

import {
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Input,
  Label,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Switch,
} from '@/components/ui';
import { normalizeAuthError } from '@/features/auth';

import { useUnsavedChanges, useUpdateUserPreferences } from '../hooks';
import { preferencesSchema, type PreferencesFormValues } from '../schemas';

import { UnsavedChangesDialog } from './UnsavedChangesDialog';

const notificationFields: {
  key: keyof NotificationPreferences;
  label: string;
  description: string;
}[] = [
  {
    key: 'emailNotifications',
    label: 'Email notifications',
    description: 'Receive optional notifications by email.',
  },
  {
    key: 'eventUpdates',
    label: 'Event updates',
    description: 'Updates about your events.',
  },
  {
    key: 'proposalUpdates',
    label: 'Proposal updates',
    description: 'Updates about submitted proposals.',
  },
  {
    key: 'reviewReminders',
    label: 'Review reminders',
    description: 'Reminders about pending reviews.',
  },
  {
    key: 'productAnnouncements',
    label: 'Product announcements',
    description: 'New features and product announcements',
  },
];

const toFormValues = (preferences: UserPreferences): PreferencesFormValues => ({
  timezone: preferences.timezone,
  language: preferences.language,
  theme: preferences.theme,
  notifications: {
    ...preferences.notificationPreferences,
  },
});

const getTimezones = (current: string): string[] => {
  const supported =
    typeof Intl.supportedValuesOf === 'function'
      ? Intl.supportedValuesOf('timeZone')
      : [
          'Asia/Kolkata',
          'Asia/Tokyo',
          'Europe/Berlin',
          'Europe/London',
          'America/New_York',
          'America/Los_Angeles',
          'Australia/Sydney',
        ];
  return Array.from(
    new Set(['UTC', current, Intl.DateTimeFormat().resolvedOptions().timeZone, ...supported]),
  ).sort();
};

export const PreferencesForm = ({ preferences }: { preferences: UserPreferences }) => {
  const mutation = useUpdateUserPreferences(preferences.userId);

  const baselineVersion = useRef(preferences.version);

  const [error, setError] = useState<string>();
  const [timezoneSearch, setTimezoneSearch] = useState('');

  const form = useForm<PreferencesFormValues>({
    resolver: zodResolver(preferencesSchema),
    defaultValues: toFormValues(preferences),
  });

  const { isDirty } = form.formState;

  const blocker = useUnsavedChanges(isDirty || mutation.isPending);

  const selectedTimezone = form.watch('timezone');

  const timezones = useMemo(
    () =>
      getTimezones(selectedTimezone).filter(
        (timezone) =>
          timezone === selectedTimezone ||
          timezone.toLowerCase().includes(timezoneSearch.toLowerCase()),
      ),
    [selectedTimezone, timezoneSearch],
  );

  useEffect(() => {
    if (!isDirty && !mutation.isPending) {
      form.reset(toFormValues(preferences));
      baselineVersion.current = preferences.version;
    }
  }, [preferences, form, isDirty, mutation.isPending]);

  const submit = form.handleSubmit(async (values) => {
    setError(undefined);

    try {
      const result = await mutation.mutateAsync({
        ...values,
        expectedVersion: baselineVersion.current,
      });

      baselineVersion.current = result.version;

      form.reset(toFormValues(result));
    } catch (error) {
      setError(normalizeAuthError(error).message);
    }
  });

  return (
    <>
      <form onSubmit={(event) => void submit(event)} className="space-y-6">
        <fieldset disabled={mutation.isPending} className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Appearance</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <Label htmlFor="theme">Theme</Label>
              <Controller
                control={form.control}
                name="theme"
                render={({ field }) => (
                  <Select
                    value={field.value}
                    onValueChange={field.onChange}
                    disabled={mutation.isPending}
                  >
                    <SelectTrigger id="theme">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value={UserTheme.LIGHT}>Light</SelectItem>
                      <SelectItem value={UserTheme.DARK}>Dark</SelectItem>
                      <SelectItem value={UserTheme.SYSTEM}>System</SelectItem>
                    </SelectContent>
                  </Select>
                )}
              />
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Regional settings</CardTitle>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="space-y-2">
                <Label htmlFor="timezone-search">Search timezones</Label>
                <Input
                  id="timezone-search"
                  className="w-full rounded-md border bg-background px-3 py-2"
                  value={timezoneSearch}
                  onChange={(event) => {
                    setTimezoneSearch(event.target.value);
                  }}
                  placeholder="Search city or region"
                />
                <Label htmlFor="timezone">Timezone</Label>
                <Controller
                  control={form.control}
                  name="timezone"
                  render={({ field }) => (
                    <Select
                      value={field.value}
                      onValueChange={field.onChange}
                      disabled={mutation.isPending}
                    >
                      <SelectTrigger id="timezone">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {timezones.map((timezone) => (
                          <SelectItem key={timezone} value={timezone}>
                            {timezone.replaceAll('_', ' ')}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                />
                {form.formState.errors.timezone && (
                  <p role="alert" className="text-destructive">
                    {form.formState.errors.timezone.message}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="language">Preferred language</Label>
                <Controller
                  control={form.control}
                  name="language"
                  render={({ field }) => (
                    <Select
                      value={field.value}
                      onValueChange={field.onChange}
                      disabled={mutation.isPending}
                    >
                      <SelectTrigger id="language">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value={UserLanguage.ENGLISH}>English</SelectItem>
                      </SelectContent>
                    </Select>
                  )}
                />

                <p className="text-sm text-muted-foreground">
                  Your preference is saved. Additional interface translations will be available in a
                  future release.
                </p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Notifications</CardTitle>
            </CardHeader>

            <CardContent className="divide-y">
              {notificationFields.map((item) => (
                <div key={item.key} className="flex items-center justify-between gap-4 py-4">
                  <div>
                    <Label htmlFor={item.key}>{item.label}</Label>

                    <p className="text-sm text-muted-foreground">{item.description}</p>
                  </div>

                  <Controller
                    control={form.control}
                    name={`notifications.${item.key}`}
                    render={({ field }) => (
                      <Switch
                        id={item.key}
                        checked={field.value}
                        onCheckedChange={field.onChange}
                        disabled={mutation.isPending}
                      />
                    )}
                  />
                </div>
              ))}

              <p className="pt-4 text-sm text-muted-foreground">
                Mandatory account and security messages are not affected by these preferences.
              </p>
            </CardContent>
          </Card>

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
                form.reset(toFormValues(preferences));
                baselineVersion.current = preferences.version;
                setError(undefined);
              }}
            >
              Discard changes
            </Button>

            <Button type="submit" disabled={!isDirty}>
              {mutation.isPending ? 'Saving...' : 'Save preferences'}
            </Button>
          </div>
        </fieldset>
      </form>

      <UnsavedChangesDialog blocker={blocker} />
    </>
  );
};
