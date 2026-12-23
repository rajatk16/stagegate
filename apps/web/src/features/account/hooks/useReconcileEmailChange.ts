import { useMutation } from '@tanstack/react-query';

import { useAuthSession } from '@/features/auth';

import { accountEmailApi } from '../api';
import { getAccountOperationToken } from '../utils';

import type { AccountOperationSession } from '../types';

export const useReconcileEmailChange = () => {
  const session = useAuthSession();

  return useMutation({
    mutationKey: ['account-email', 'reconcile'],
    retry: false,
    mutationFn: async (operation: AccountOperationSession) => {
      await operation.user.reload();

      const token = await getAccountOperationToken(operation, session);

      return accountEmailApi.reconcile(token);
    },
  });
};
