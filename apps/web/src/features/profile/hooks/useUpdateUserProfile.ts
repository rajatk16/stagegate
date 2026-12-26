import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';

import { useAuthStore } from '@/features/auth';

import { userSettingsApi } from '../api';
import { userSettingsQueryKeys } from '../constants';
import { synchronizeUserProfile } from '../lib';

import type { UpdateUserProfileRequest, UserProfile } from '@stagegate/contracts';

export const isCurrentUser = (userId: string): boolean => {
  const { state } = useAuthStore.getState();

  return state.status === 'AUTHENTICATED' && state.user.userId === userId;
};

export const useUpdateUserProfile = (userId: string) => {
  const queryClient = useQueryClient();
  const queryKey = userSettingsQueryKeys.profile(userId);

  return useMutation({
    mutationKey: [...queryKey, 'update'],
    scope: { id: `profile:${userId}` },
    retry: false,
    mutationFn: (input: UpdateUserProfileRequest) => userSettingsApi.updateProfile(input),
    onMutate: async (input) => {
      await queryClient.cancelQueries({ queryKey });
      const previous = queryClient.getQueryData<UserProfile>(queryKey);

      if (previous && isCurrentUser(userId)) {
        queryClient.setQueryData<UserProfile>(queryKey, {
          ...previous,
          displayName: input.displayName,
        });
      }

      return { previous };
    },
    onError: (_error, _input, context) => {
      if (context?.previous && isCurrentUser(userId)) {
        queryClient.setQueryData(queryKey, context.previous);
      }
    },
    onSuccess: (profile) => {
      if (!isCurrentUser(userId)) return;

      synchronizeUserProfile(queryClient, profile);

      toast.success('Profile updated.');
    },
    onSettled: async () => {
      if (!isCurrentUser(userId)) return;

      await queryClient.invalidateQueries({ queryKey });
    },
  });
};
