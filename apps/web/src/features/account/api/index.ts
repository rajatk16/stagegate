import z from 'zod';

import {
  AccountSessionRevocationStatus,
  UserStatus,
  type AccountDetails,
  type AccountLifecycleResponse,
  type AccountLifecycleStatus,
  type DeactivateAccountRequest,
  type DeactivateAccountResponse,
} from '@stagegate/contracts';

import { apiClient } from '@/api';

const accountDetailsSchema = z.object({
  userId: z.string(),
  email: z.email(),
  status: z.enum(UserStatus),
  version: z.number(),
  createdAt: z.string(),
  deactivatedAt: z.string().nullable(),
});

const accountLifecycleStatusSchema = z.object({
  status: z.enum(UserStatus),
  canReactivate: z.boolean(),
  canDelete: z.boolean(),
  deactivatedAt: z.string().nullable(),
  sessionRevocation: z.object({
    status: z.enum(AccountSessionRevocationStatus),
    completedAt: z.string().nullable(),
  }),
});

const accountLifecycleResponseSchema = z.object({
  status: z.enum(UserStatus),
});

const deactivateAccountResponseSchema = z.object({
  status: z.enum(UserStatus),
  sessionRevocationStatus: z.literal(AccountSessionRevocationStatus.PENDING),
});

export const accountApi = {
  getAccount: async (signal?: AbortSignal): Promise<AccountDetails> => {
    const options = signal ? { signal } : undefined;
    return apiClient.get('/users/me/account', accountDetailsSchema, options);
  },
  getStatus: async (signal?: AbortSignal): Promise<AccountLifecycleStatus> => {
    const options = signal ? { signal } : undefined;
    return await apiClient.get('/auth/account/status', accountLifecycleStatusSchema, options);
  },
  deactivate: async (
    input: DeactivateAccountRequest,
    token: string,
  ): Promise<DeactivateAccountResponse> =>
    apiClient.post('/users/me/account/deactivate', input, deactivateAccountResponseSchema, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }),
  reactivate: async (token: string): Promise<AccountLifecycleResponse> =>
    apiClient.post('/auth/account/reactivate', undefined, accountLifecycleResponseSchema, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }),
};
