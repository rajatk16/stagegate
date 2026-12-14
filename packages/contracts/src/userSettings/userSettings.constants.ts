import {
  UserLanguage,
  UserTheme,
  type NotificationPreferences,
  type UserPreferences,
} from './userPreferences.contract.js';

export const USER_PROFILE_LIMITS = Object.freeze({
  DISPLAY_NAME_MIN_LENGTH: 1,
  DISPLAY_NAME_MAX_LENGTH: 100,
});

export const USER_AVATAR_LIMITS = Object.freeze({
  MAX_FILE_SIZE: 5 * 1024 * 1024,
  MAX_INPUT_PIXELS: 16_000_000,
  OUTPUT_WIDTH: 512,
  OUTPUT_HEIGHT: 512,
  OUTPUT_QUALITY: 85,
});

export const USER_AVATAR_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

export const DEFAULT_NOTIFICATION_PREFERENCES: Readonly<NotificationPreferences> = Object.freeze({
  emailNotifications: true,
  eventUpdates: true,
  proposalUpdates: true,
  reviewReminders: true,
  productAnnouncements: false,
});

export const createDefaultUserPreferences = (userId: string): UserPreferences => ({
  userId,
  timezone: 'UTC',
  language: UserLanguage.ENGLISH,
  theme: UserTheme.SYSTEM,
  notificationPreferences: {
    ...DEFAULT_NOTIFICATION_PREFERENCES,
  },
  version: 0,
  updatedAt: null,
});

export const isValidTimeZone = (value: string): boolean => {
  if (!value || value.length > 100) {
    return false;
  }

  if (/^[+-]/u.test(value)) {
    return false;
  }

  try {
    new Intl.DateTimeFormat('en-US', {
      timeZone: value,
    });

    return true;
  } catch {
    return false;
  }
};
