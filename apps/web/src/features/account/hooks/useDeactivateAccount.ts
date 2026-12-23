import { useMutation, useQueryClient } from '@tanstack/react-query';

import { useAuthSession } from '@/features/auth';

import { accountApi } from '../api';
import { accountQueryKeys } from '../constants';
import { getAccountOperationToken, isAccountOperationCurrent } from '../utils';

import type { AccountOperationSession } from '../types';
import type { DeactivateAccountRequest } from '@stagegate/contracts';

interface DeactivationVariables {
  input: DeactivateAccountRequest;
  operation: AccountOperationSession;
}

export const useDeactivateAccount = () => {
  const session = useAuthSession();
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ['account', 'deactivate'],
    retry: false,
    mutationFn: async ({ input, operation }: DeactivationVariables) => {
      const token = await getAccountOperationToken(operation, session);

      return accountApi.deactivate(input, token);
    },
    onSuccess: async (_response, variables) => {
      if (!isAccountOperationCurrent(variables.operation, session)) {
        return;
      }

      try {
        await session.logout();
      } finally {
        if (isAccountOperationCurrent(variables.operation, session)) {
          await queryClient.cancelQueries();

          queryClient.clear();

          await session.refreshSession();
        }
      }
    },
    onError: async (_error, variables) => {
      if (!isAccountOperationCurrent(variables.operation, session)) {
        return;
      }

      await queryClient.invalidateQueries({
        queryKey: accountQueryKeys.all,
      });
    },
  });
};
