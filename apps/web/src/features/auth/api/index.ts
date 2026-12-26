import z from 'zod';

import {
  UserStatus,
  type AuthenticatedUser,
  type IdentityActivationResponse,
  type RevokeSessionsResponse,
} from '@stagegate/contracts';

import { apiClient } from '@/api';

const authenticatedUserSchema = z.object({
  userId: z.string(),
  email: z.string(),
  displayName: z.string(),
  avatarUrl: z.string().nullable(),
  status: z.literal(UserStatus.ACTIVE),
});

const identityActivationResponse = z.object({
  user: authenticatedUserSchema,
  created: z.boolean(),
});

const revokeSessionsResponseSchema = z.object({
  revoked: z.literal(true),
  scope: z.literal('ALL'),
});

export const authApi = {
  async getMe(signal?: AbortSignal): Promise<AuthenticatedUser> {
    const options = signal === undefined ? undefined : { signal };

    return apiClient.get('/auth/me', authenticatedUserSchema, options);
  },
  async activate(signal?: AbortSignal): Promise<IdentityActivationResponse> {
    const options = signal === undefined ? undefined : { signal };

    return await apiClient.post('/auth/activate', undefined, identityActivationResponse, options);
  },
  async revokeSessions(token: string): Promise<RevokeSessionsResponse> {
    return apiClient.post('/auth/sessions/revoke', undefined, revokeSessionsResponseSchema, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
  },
};
