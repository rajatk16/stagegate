import { ACCOUNT_DELETION_CONFIRMATION } from '@stagegate/contracts';

import { accountDeletionApi } from '../api';
import { assertAccountOperationCurrent, getAccountOperationToken } from '../utils';

import type { AccountOperationSession, SessionGenerationReader } from '../types';

export const requestAccountDeletion = async (
  operation: AccountOperationSession,
  session: SessionGenerationReader,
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
