import { accountApi } from '../api';
import { accountQueryKeys } from '../constants';

import { useAccountSnapshot } from './useAccountSnapshot';

export const useAccountStatus = (enabled = true) =>
  useAccountSnapshot({
    enabled,
    key: accountQueryKeys.status,
    load: (token) => accountApi.getStatus(token),
  });
