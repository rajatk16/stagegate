import { accountDeletionApi } from '../api';
import { accountQueryKeys } from '../constants';

import { useAccountSnapshot } from './useAccountSnapshot';

export const useAccountDeletionStatus = () =>
  useAccountSnapshot({
    key: accountQueryKeys.deletion,
    load: (token) => accountDeletionApi.getStatus(token),
    poll: true,
  });
