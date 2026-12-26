export const userSettingsQueryKeys = {
  all: ['user-settings'],
  user: (userId: string) => ['user-settings', userId],
  profile: (userId: string) => ['user-settings', userId, 'profile'],
  preferences: (userId: string) => ['user-settings', userId, 'preferences'],
  avatar: (userId: string, avatarUrl: string) => ['user-settings', userId, 'avatar', avatarUrl],
};
