import { ACCOUNT_DELETION_CONFIRMATION } from '@stagegate/contracts';

import { accountDeletionApi } from '../api';
import { assertAccountOperationCurrent, getAccountOperationToken } from '../utils';

import type { AccountOperationSession } from '../types';
import type { AuthSessionService } from '@/features/auth';

export const requestAccountDeletion = async (
  operation: AccountOperationSession,
  session: AuthSessionService,
) => {
  assertAccountOperationCurrent(operation, session);

  const token = await getAccountOperationToken(operation, session);

  assertAccountOperationCurrent(operation, session);

  return accountDeletionApi.request(
    {
      confirmation: ACCOUNT_DELETION_CONFIRMATION,
    },
    token,
  );
};
