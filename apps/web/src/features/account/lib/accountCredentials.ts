import { updatePassword, verifyBeforeUpdateEmail } from 'firebase/auth';

import { isValidPassword } from '@stagegate/contracts';

import { paths } from '@/app/router/paths';
import { firebaseAuth, firebaseRuntimeConfig } from '@/lib';

import { assertAccountOperationCurrent } from '../utils';

import type { AccountOperationSession, SessionGenerationReader } from '../types';

export const sendEmailChangeVerification = async (
  operation: AccountOperationSession,
  session: SessionGenerationReader,
  email: string,
): Promise<void> => {
  assertAccountOperationCurrent(operation, session);

  await verifyBeforeUpdateEmail(operation.user, email, {
    url: new URL(paths.auth.emailChangeRecovery, firebaseRuntimeConfig.appOrigin).toString(),
    handleCodeInApp: false,
  });

  assertAccountOperationCurrent(operation, session);
};

export const changeAccountPassword = async (
  operation: AccountOperationSession,
  session: SessionGenerationReader,
  password: string,
): Promise<void> => {
  assertAccountOperationCurrent(operation, session);

  if (!isValidPassword(password)) {
    throw new Error('Password does not meet the password policy.');
  }

  const hasPasswordProvider = operation.user.providerData.some(
    (provider) => provider.providerId === 'password',
  );

  if (!hasPasswordProvider) {
    throw new Error('Set up password sign-in before changing your password');
  }

  await updatePassword(operation.user, password);
};

export const hasPasswordProvider = (): boolean =>
  Boolean(
    firebaseAuth.currentUser?.providerData.some((provider) => provider.providerId === 'password'),
  );
