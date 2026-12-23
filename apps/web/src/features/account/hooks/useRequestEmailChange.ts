import { useMutation, useQueryClient } from '@tanstack/react-query';

import { EmailChangeStatus } from '@stagegate/contracts';

import { useAuthSession } from '@/features/auth';

import { accountEmailApi } from '../api';
import { accountEmailQueryKeys } from '../constants';
import { sendEmailChangeVerification } from '../lib';
import {
  assertAccountOperationCurrent,
  getAccountOperationToken,
  isAccountOperationCurrent,
} from '../utils';

import type { AccountOperationSession } from '../types';

interface RequestVariables {
  email: string;
  operation: AccountOperationSession;
}

export const useRequestEmailChange = () => {
  const session = useAuthSession();
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ['account-email', 'request'],
    retry: false,
    mutationFn: async ({ email, operation }: RequestVariables) => {
      const token = await getAccountOperationToken(operation, session);

      const response = await accountEmailApi.request({ email }, token);

      assertAccountOperationCurrent(operation, session);

      if (response.change.status !== EmailChangeStatus.PENDING_VERIFICATION) {
        throw new Error('This email-change request has expired.');
      }

      await sendEmailChangeVerification(operation, session, response.change.requestedEmail);

      return response;
    },
    onSettled: async (_data, _error, variables) => {
      if (isAccountOperationCurrent(variables.operation, session)) {
        await queryClient.invalidateQueries({
          queryKey: accountEmailQueryKeys.all,
        });
      }
    },
  });
};
