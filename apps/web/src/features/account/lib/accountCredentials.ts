import { updatePassword, verifyBeforeUpdateEmail } from 'firebase/auth';

import { isValidPassword } from '@stagegate/contracts';

import { firebaseAuth, firebaseRuntimeConfig } from '@/lib';

import { assertAccountOperationCurrent } from '../utils';

import type { AccountOperationSession } from '../types';
import type { AuthSessionService } from '@/features/auth';

export const sendEmailChangeVerification = async (
  operation: AccountOperationSession,
  session: AuthSessionService,
  email: string,
): Promise<void> => {
  assertAccountOperationCurrent(operation, session);

  await verifyBeforeUpdateEmail(operation.principal, email, {
    url: `${firebaseRuntimeConfig.appOrigin}/auth/recover-email`,
    handleCodeInApp: false,
  });

  assertAccountOperationCurrent(operation, session);
};

export const changeAccountPassword = async (
  operation: AccountOperationSession,
  session: AuthSessionService,
  password: string,
): Promise<void> => {
  assertAccountOperationCurrent(operation, session);

  if (!isValidPassword(password)) {
    throw new Error('Password does not meet the password policy.');
  }

  const hasPasswordProvider = operation.principal.providerData.some(
    (provider) => provider.providerId === 'password',
  );

  if (!hasPasswordProvider) {
    throw new Error('Set up password sign-in before changing your password');
  }

  await updatePassword(operation.principal, password);
};

export const hasPasswordProvider = (): boolean =>
  Boolean(
    firebaseAuth.currentUser?.providerData.some((provider) => provider.providerId === 'password'),
  );
