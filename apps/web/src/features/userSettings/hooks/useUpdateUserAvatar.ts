import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';

import { userSettingsApi } from '../api';
import { userSettingsQueryKeys } from '../constants';
import { synchronizeUserProfile } from '../lib';

import { isCurrentUser } from './useUpdateUserProfile';

export const useUpdateUserAvatar = (userId: string) => {
  const queryClient = useQueryClient();

  const queryKey = userSettingsQueryKeys.profile(userId);

  return useMutation({
    mutationKey: [...queryKey, 'avatar'],
    scope: { id: `profile:${userId}` },
    retry: false,
    mutationFn: (
      input:
        | {
            action: 'upload';
            file: File;
            expectedVersion: number;
          }
        | {
            action: 'remove';
            expectedVersion: number;
          },
    ) => {
      if (input.action === 'upload') {
        return userSettingsApi.uploadAvatar(input.file, input.expectedVersion);
      }

      return userSettingsApi.removeAvatar(input.expectedVersion);
    },
    onSuccess: (profile) => {
      if (!isCurrentUser(userId)) return;

      synchronizeUserProfile(queryClient, profile);

      toast.success('Avatar updated.');
    },
    onSettled: async () => {
      if (!isCurrentUser(userId)) return;

      await queryClient.invalidateQueries({ queryKey });
    },
  });
};
