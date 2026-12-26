import { useAuthStore } from '@/features/auth';

import { userSettingsQueryKeys } from '../constants';

import type { UserProfile } from '@stagegate/contracts';
import type { QueryClient } from '@tanstack/react-query';

export const synchronizeUserProfile = (queryClient: QueryClient, profile: UserProfile) => {
  const store = useAuthStore.getState();
  const state = store.state;

  if (state.status !== 'AUTHENTICATED' || state.user.userId !== profile.userId) {
    return;
  }

  queryClient.setQueryData(userSettingsQueryKeys.profile(profile.userId), profile);

  store.transition({
    ...state,
    user: {
      ...state.user,
      displayName: profile.displayName,
      avatarUrl: profile.avatarUrl,
    },
  });
};
