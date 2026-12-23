import { firebaseAuth } from '@/lib';

import { AccountSessionChangedError } from '../errors';

import type { AccountOperationSession, SessionGenerationReader } from '../types';

export const captureAccountOperationSession = (
  session: SessionGenerationReader,
): AccountOperationSession => {
  const user = firebaseAuth.currentUser;

  if (!user) {
    throw new AccountSessionChangedError();
  }

  return {
    user,
    generation: session.getGeneration(),
  };
};

export const isAccountOperationCurrent = (
  operation: AccountOperationSession,
  session: SessionGenerationReader,
): boolean =>
  firebaseAuth.currentUser === operation.user && session.getGeneration() === operation.generation;

export const assertAccountOperationCurrent = (
  operation: AccountOperationSession,
  session: SessionGenerationReader,
): void => {
  if (!isAccountOperationCurrent(operation, session)) {
    throw new AccountSessionChangedError();
  }
};

export const getAccountOperationToken = async (
  operation: AccountOperationSession,
  session: SessionGenerationReader,
): Promise<string> => {
  assertAccountOperationCurrent(operation, session);

  const token = await operation.user.getIdToken(true);

  assertAccountOperationCurrent(operation, session);

  return token;
};
