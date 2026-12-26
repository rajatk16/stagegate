import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';

import { userSettingsApi } from '../api';
import { userSettingsQueryKeys } from '../constants';

import { isCurrentUser } from './useUpdateUserProfile';

import type { UpdateUserPreferencesRequest, UserPreferences } from '@stagegate/contracts';

export const useUpdateUserPreferences = (userId: string) => {
  const queryClient = useQueryClient();

  const queryKey = userSettingsQueryKeys.preferences(userId);

  return useMutation({
    mutationKey: [...queryKey, 'update'],
    scope: { id: `preferences:${userId}` },
    retry: false,
    mutationFn: (input: UpdateUserPreferencesRequest) => userSettingsApi.updatePreferences(input),
    onMutate: async (input) => {
      await queryClient.cancelQueries({ queryKey });
      const previous = queryClient.getQueryData<UserPreferences>(queryKey);

      if (previous && isCurrentUser(userId)) {
        queryClient.setQueryData<UserPreferences>(queryKey, {
          ...previous,
          timezone: input.timezone ?? previous.timezone,
          language: input.language ?? previous.language,
          theme: input.theme ?? previous.theme,
          notificationPreferences: {
            ...previous.notificationPreferences,
            ...input.notifications,
          },
        });
      }

      return { previous };
    },
    onError: (_error, _input, context) => {
      if (context?.previous && isCurrentUser(userId)) {
        queryClient.setQueryData(queryKey, context.previous);
      }
    },
    onSuccess: (preferences) => {
      if (!isCurrentUser(userId)) return;

      queryClient.setQueryData(queryKey, preferences);

      toast.success('Preferences updated.');
    },
    onSettled: async () => {
      if (!isCurrentUser(userId)) return;

      await queryClient.invalidateQueries({ queryKey });
    },
  });
};
