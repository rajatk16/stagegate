import z from 'zod';

import { isValidPassword, PASSWORD_POLICY } from '@stagegate/contracts';

export const changeEmailSchema = z.object({
  email: z.email('Enter a valid email address').trim().toLowerCase().max(254),
});

export type ChangeEmailFormValues = z.infer<typeof changeEmailSchema>;

export const changePasswordSchema = z
  .object({
    password: z.string().refine(isValidPassword, {
      message: `Use between ${PASSWORD_POLICY.MIN_LENGTH.toString()} and ${PASSWORD_POLICY.MAX_LENGTH.toString()} characters`,
    }),
    confirmPassword: z.string(),
  })
  .refine((values) => values.password === values.confirmPassword, {
    path: ['confirmPassword'],
    message: 'Passwords do not match.',
  });

export type ChangePasswordFormValues = z.infer<typeof changePasswordSchema>;
