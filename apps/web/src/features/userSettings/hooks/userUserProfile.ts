import { useQuery } from '@tanstack/react-query';

import { useAuth } from '@/features/auth';

import { userSettingsApi } from '../api';
import { userSettingsQueryKeys } from '../constants';

export const useUserProfile = () => {
  const { user } = useAuth();

  return useQuery({
    queryKey: userSettingsQueryKeys.profile(user?.userId ?? ''),
    queryFn: ({ signal }) => userSettingsApi.getProfile(signal),
    enabled: Boolean(user?.userId),
    staleTime: 60_000,
  });
};
