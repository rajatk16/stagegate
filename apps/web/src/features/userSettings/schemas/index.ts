import z from 'zod';

import {
  isValidTimeZone,
  USER_AVATAR_LIMITS,
  USER_AVATAR_MIME_TYPES,
  UserLanguage,
  UserTheme,
} from '@stagegate/contracts';

export const profileSchema = z.object({
  displayName: z
    .string()
    .trim()
    .min(1, 'Display name is required.')
    .refine(
      (value) => Array.from(value).length <= 100,
      'Display name must contain at most 100 characters.',
    )
    .refine((value) => !/[\p{Cc}\p{Cs}]/u.test(value), 'Display name contains invalid characters.'),
});

export const preferencesSchema = z.object({
  timezone: z.string().refine(isValidTimeZone, 'Select a valid timezone.'),
  language: z.enum(UserLanguage),
  theme: z.enum(UserTheme),
  notifications: z.object({
    emailNotifications: z.boolean(),
    eventUpdates: z.boolean(),
    proposalUpdates: z.boolean(),
    reviewReminders: z.boolean(),
    productAnnouncements: z.boolean(),
  }),
});

export const avatarSchema = z
  .instanceof(File)
  .refine((file) => file.size > 0, 'Select a non-empty image.')
  .refine(
    (file) => file.size <= USER_AVATAR_LIMITS.MAX_FILE_SIZE,
    'Image must be smaller than 5 MiB',
  )
  .refine(
    (file) => USER_AVATAR_MIME_TYPES.some((type) => type === file.type),
    'Only JPEG, PNG, and WebP images are supported.',
  );

export type ProfileFormValues = z.infer<typeof profileSchema>;
export type PreferencesFormValues = z.infer<typeof preferencesSchema>;
