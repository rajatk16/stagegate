import z from 'zod';

import {
  EmailChangeStatus,
  type EmailChangeStatusResponse,
  type ReconcileEmailChangeResponse,
  type RequestEmailChangeRequest,
  type RequestEmailChangeResponse,
} from '@stagegate/contracts';

import { apiClient } from '@/api';

const emailChangeStatusResponseSchema = z.object({
  change: z
    .object({
      requestId: z.string(),
      previousEmail: z.email(),
      requestedEmail: z.email(),
      status: z.enum(EmailChangeStatus),
      requestedAt: z.string(),
      expiresAt: z.string(),
    })
    .nullable(),
});

const requestEmailChangeResponse = z.object({
  change: z.object({
    requestId: z.string(),
    previousEmail: z.email(),
    requestedEmail: z.email(),
    status: z.enum(EmailChangeStatus),
    requestedAt: z.string(),
    expiresAt: z.string(),
  }),
});

const reconcileEmailChangeResponseSchema = z.object({
  email: z.email(),
  changed: z.boolean(),
  requiresSignIn: z.boolean(),
});

export const accountEmailApi = {
  getStatus: async (token: string): Promise<EmailChangeStatusResponse> => {
    return await apiClient.get('/users/me/account/email-change', emailChangeStatusResponseSchema, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
  },
  request: async (
    input: RequestEmailChangeRequest,
    token: string,
  ): Promise<RequestEmailChangeResponse> =>
    apiClient.post('/users/me/account/email-change', input, requestEmailChangeResponse, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }),
  getRecoveryStatus: async (token: string): Promise<EmailChangeStatusResponse> =>
    apiClient.get('/auth/account/email-change/status', emailChangeStatusResponseSchema, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }),
  reconcile: async (token: string): Promise<ReconcileEmailChangeResponse> =>
    apiClient.post(
      '/auth/account/emailchange/reconcile',
      undefined,
      reconcileEmailChangeResponseSchema,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
    ),
};
