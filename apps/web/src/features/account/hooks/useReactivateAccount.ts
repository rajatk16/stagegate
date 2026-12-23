import { useMutation, useQueryClient } from '@tanstack/react-query';

import { useAuthSession } from '@/features/auth';

import { accountApi } from '../api';
import { accountQueryKeys } from '../constants';
import { getAccountOperationToken, isAccountOperationCurrent } from '../utils';

import type { AccountOperationSession } from '../types';

interface ReactivationVariables {
  operation: AccountOperationSession;
}

export const useReactivateAccount = () => {
  const session = useAuthSession();
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ['account', 'reactivate'],
    retry: false,
    mutationFn: async ({ operation }: ReactivationVariables) => {
      const token = await getAccountOperationToken(operation, session);

      return accountApi.reactivate(token);
    },
    onSuccess: async (_response, variables) => {
      if (!isAccountOperationCurrent(variables.operation, session)) {
        return;
      }

      await queryClient.cancelQueries({
        queryKey: accountQueryKeys.status(variables.operation.user.uid),
      });

      if (!isAccountOperationCurrent(variables.operation, session)) {
        return;
      }

      queryClient.removeQueries({
        queryKey: accountQueryKeys.status(variables.operation.user.uid),
      });

      await session.refreshSession();
    },
  });
};
