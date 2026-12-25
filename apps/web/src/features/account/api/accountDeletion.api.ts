import z from 'zod';

import {
  AccountDeletionStatus,
  type AccountDeletionResponse,
  type AccountDeletionStatusResponse,
  type DeleteAccountRequest,
} from '@stagegate/contracts';

import { apiClient } from '@/api';

const accountDeletionResponseSchema = z.object({
  deletionId: z.string(),
  status: z.enum(AccountDeletionStatus),
  requestedAt: z.string(),
});

const accountDeletionStatusResponseSchema = z.object({
  deletion: accountDeletionResponseSchema,
});

export const accountDeletionApi = {
  async request(input: DeleteAccountRequest, token: string): Promise<AccountDeletionResponse> {
    return apiClient.post('/auth/account/deletion', input, accountDeletionResponseSchema, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
  },
  async getStatus(token: string): Promise<AccountDeletionStatusResponse> {
    return apiClient.get('/auth/account/deletion/status', accountDeletionStatusResponseSchema, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
  },
};
