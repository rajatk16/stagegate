import { accountEmailApi } from '../api';
import { accountQueryKeys } from '../constants';

import { useAccountSnapshot } from './useAccountSnapshot';

export const useAccountEmailRecoveryStatus = () =>
  useAccountSnapshot({
    key: accountQueryKeys.emailRecovery,
    load: (token) => accountEmailApi.getRecoveryStatus(token),
  });
