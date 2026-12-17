import { useQuery } from '@tanstack/react-query';

import { useAuth } from '@/features/auth';

import { accountApi } from '../api';
import { accountQueryKeys } from '../constants';

export const useAccountDetails = () => {
  const { user, isAuthenticated } = useAuth();

  return useQuery({
    queryKey: accountQueryKeys.details(user?.userId ?? ''),
    queryFn: ({ signal }) => accountApi.getAccount(signal),
    enabled: isAuthenticated && Boolean(user?.userId),
    staleTime: 0,
  });
};
