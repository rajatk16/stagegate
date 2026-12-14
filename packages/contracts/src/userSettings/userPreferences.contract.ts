export enum UserTheme {
  LIGHT = 'light',
  DARK = 'dark',
  SYSTEM = 'system',
}

export enum UserLanguage {
  ENGLISH = 'en',
}

export interface NotificationPreferences {
  emailNotifications: boolean;
  eventUpdates: boolean;
  proposalUpdates: boolean;
  reviewReminders: boolean;
  productAnnouncements: boolean;
}

export interface UserPreferences {
  readonly userId: string;
  readonly timezone: string;
  readonly language: UserLanguage;
  readonly theme: UserTheme;
  readonly notificationPreferences: Readonly<NotificationPreferences>;
  readonly version: number;
  readonly updatedAt: string | null;
}

export interface UpdateUserPreferencesRequest {
  timezone?: string;
  language?: UserLanguage;
  theme?: UserTheme;
  notifications?: Partial<NotificationPreferences>;
  expectedVersion: number;
}
