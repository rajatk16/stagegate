import { useAuth } from '@/features/auth';

import { accountEmailApi } from '../api';
import { accountQueryKeys } from '../constants';

import { useAccountSnapshot } from './useAccountSnapshot';

export const useAccountEmailStatus = () => {
  const { isAuthenticated } = useAuth();

  return useAccountSnapshot({
    enabled: isAuthenticated,
    key: accountQueryKeys.emailChange,
    load: (token) => accountEmailApi.getStatus(token),
  });
};
