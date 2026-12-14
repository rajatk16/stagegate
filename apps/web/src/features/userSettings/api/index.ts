import z from 'zod';

import {
  isManagedUserAvatarUrl,
  USER_AVATAR_CONTENT_PATH,
  UserLanguage,
  UserTheme,
  type UpdateUserPreferencesRequest,
  type UpdateUserProfileRequest,
  type UserPreferences,
  type UserProfile,
} from '@stagegate/contracts';

import { apiClient } from '@/api';

const userProfileSchema = z.object({
  userId: z.string(),
  email: z.email(),
  displayName: z.string(),
  avatarUrl: z
    .string()
    .refine(
      (value) =>
        isManagedUserAvatarUrl(value) || z.url({ protocol: /^https$/u }).safeParse(value).success,
      'Invalid avatar URL.',
    )
    .nullable(),
  version: z.number(),
  createdAt: z.iso.datetime(),
  updatedAt: z.iso.datetime(),
});

const userPreferencesSchema = z.object({
  userId: z.string(),
  timezone: z.string(),
  language: z.enum(UserLanguage),
  theme: z.enum(UserTheme),
  notificationPreferences: z.object({
    emailNotifications: z.boolean(),
    eventUpdates: z.boolean(),
    proposalUpdates: z.boolean(),
    reviewReminders: z.boolean(),
    productAnnouncements: z.boolean(),
  }),
  version: z.number(),
  updatedAt: z.iso.datetime().nullable(),
});

export const userSettingsApi = {
  getProfile: async (signal?: AbortSignal): Promise<UserProfile> => {
    const options = signal === undefined ? undefined : { signal };
    return apiClient.get('/users/me/profile', userProfileSchema, options);
  },
  updateProfile: async (input: UpdateUserProfileRequest): Promise<UserProfile> =>
    apiClient.patch('/users/me/profile', input, userProfileSchema),
  getPreferences: (signal?: AbortSignal): Promise<UserPreferences> => {
    const options = signal === undefined ? undefined : { signal };
    return apiClient.get('/users/me/preferences', userPreferencesSchema, options);
  },
  updatePreferences: (input: UpdateUserPreferencesRequest): Promise<UserPreferences> =>
    apiClient.patch('/users/me/preferences', input, userPreferencesSchema),
  uploadAvatar: async (file: File, expectedVersion: number): Promise<UserProfile> => {
    const body = new FormData();

    body.append('file', file);
    body.append('expectedVersion', expectedVersion.toString());

    return apiClient.put('/users/me/avatar', body, userProfileSchema);
  },
  removeAvatar: async (expectedVersion: number): Promise<UserProfile> => {
    const response = await apiClient.request({
      method: 'DELETE',
      path: '/users/me/avatar',
      body: {
        expectedVersion,
      },
      schema: userProfileSchema,
    });

    return response.data;
  },
  getAvatar: async (avatarUrl: string, signal?: AbortSignal): Promise<Blob> => {
    if (!isManagedUserAvatarUrl(avatarUrl)) {
      throw new Error('Invalid managed avatar URL.');
    }

    return apiClient.requestRaw({
      method: 'GET',
      path: USER_AVATAR_CONTENT_PATH,
      query: { v: avatarUrl.split('?v=')[1] ?? '' },
      responseType: 'blob',
      schema: z.instanceof(Blob),
      ...(signal ? { signal } : {}),
    });
  },
};
