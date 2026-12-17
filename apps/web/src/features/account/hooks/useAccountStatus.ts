import { useQuery } from '@tanstack/react-query';

import { AccountSessionRevocationStatus, UserStatus } from '@stagegate/contracts';

import { useAuth } from '@/features/auth';

import { accountApi } from '../api';
import { accountQueryKeys } from '../constants';

export const useAccountStatus = () => {
  const { identity, isLoading } = useAuth();

  return useQuery({
    queryKey: accountQueryKeys.status(identity?.uid ?? ''),
    queryFn: ({ signal }) => accountApi.getStatus(signal),
    enabled: !isLoading && Boolean(identity?.uid),
    staleTime: 0,
    retry: false,
    refetchInterval: (query) => {
      const { data } = query.state;

      if (!data || data.status !== UserStatus.DEACTIVATED) {
        return false;
      }

      const status = data.sessionRevocation.status;

      if (
        status === AccountSessionRevocationStatus.PENDING ||
        status === AccountSessionRevocationStatus.PROCESSING ||
        status === AccountSessionRevocationStatus.RETRY
      ) {
        return 5_000;
      }
      return false;
    },
    refetchIntervalInBackground: false,
  });
};
