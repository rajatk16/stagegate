import { AuthClientError, useAuthStore } from '@/features/auth';
import { firebaseAuth } from '@/lib';

import type { AccountOperationSession } from '../types';
import type { AuthSessionService } from '@/features/auth';

export const captureAccountOperationSession = (
  session: AuthSessionService,
): AccountOperationSession => {
  const principal = firebaseAuth.currentUser;
  const state = useAuthStore.getState().state;

  if (
    !principal ||
    !principal.emailVerified ||
    !session.canAuthenticateRequests() ||
    (state.status !== 'AUTHENTICATED' && state.status !== 'BLOCKED') ||
    state.identity.uid !== principal.uid
  ) {
    throw new AuthClientError('AUTH_SESSION_CHANGED');
  }

  return Object.freeze({
    principal,
    uid: principal.uid,
    generation: session.getGeneration(),
  });
};

export const isAccountOperationCurrent = (
  operation: AccountOperationSession,
  session: AuthSessionService,
): boolean => {
  const state = useAuthStore.getState().state;

  return (
    (state.status === 'AUTHENTICATED' || state.status === 'BLOCKED') &&
    state.identity.uid === operation.uid &&
    firebaseAuth.currentUser === operation.principal &&
    operation.principal.uid === operation.uid &&
    operation.principal.emailVerified &&
    session.getGeneration() === operation.generation &&
    session.canAuthenticateRequests()
  );
};

export const assertAccountOperationCurrent = (
  operation: AccountOperationSession,
  session: AuthSessionService,
): void => {
  if (!isAccountOperationCurrent(operation, session)) {
    throw new AuthClientError('AUTH_SESSION_CHANGED');
  }
};

export const getAccountOperationToken = async (
  operation: AccountOperationSession,
  session: AuthSessionService,
  forceRefresh = true,
): Promise<string> => {
  assertAccountOperationCurrent(operation, session);

  const token = await operation.principal.getIdToken(forceRefresh);

  assertAccountOperationCurrent(operation, session);

  return token;
};
