import { useQuery } from '@tanstack/react-query';

import { useAuth } from '@/features/auth';

import { accountEmailApi } from '../api';
import { accountEmailQueryKeys } from '../constants';

export const useAccountEmailStatus = () => {
  const { user, isAuthenticated } = useAuth();

  return useQuery({
    queryKey: accountEmailQueryKeys.status(user?.userId ?? ''),
    queryFn: ({ signal }) => accountEmailApi.getStatus(signal),
    enabled: isAuthenticated && Boolean(user?.userId),
    staleTime: 0,
    refetchOnWindowFocus: true,
  });
};
