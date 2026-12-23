import { useQuery } from '@tanstack/react-query';

import { useAuth } from '@/features/auth';

import { userSettingsApi } from '../api';
import { userSettingsQueryKeys } from '../constants';

export const useUserPreferences = () => {
  const { user } = useAuth();

  return useQuery({
    queryKey: userSettingsQueryKeys.preferences(user?.userId ?? ''),
    queryFn: ({ signal }) => userSettingsApi.getPreferences(signal),
    enabled: Boolean(user?.userId),
  });
};
