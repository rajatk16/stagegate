import { useMutation } from '@tanstack/react-query';

import { getAuthErrorCode, isEmailRecoveryErrorCode, useAuthSession } from '@/features/auth';

import { accountEmailApi } from '../api';
import { getAccountOperationToken, isAccountOperationCurrent } from '../utils';

import type { AccountOperationSession } from '../types';

export const useReconcileEmailChange = () => {
  const session = useAuthSession();

  return useMutation({
    mutationKey: ['account-email', 'reconcile'],
    retry: false,
    mutationFn: async (operation: AccountOperationSession) => {
      await operation.principal.reload();

      const token = await getAccountOperationToken(operation, session);

      try {
        return await accountEmailApi.reconcile(token);
      } catch (error) {
        if (
          isAccountOperationCurrent(operation, session) &&
          isEmailRecoveryErrorCode(getAuthErrorCode(error))
        ) {
          session.restrictSession(error, operation.principal);
        }

        throw error;
      }
    },
  });
};
