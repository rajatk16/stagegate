import { useQueryClient } from '@tanstack/react-query';
import { useEffect, useState, type PropsWithChildren } from 'react';

import { registerAuthTokenResolver } from '@/api';
import { AuthLoading, AuthSessionService } from '@/features/auth';
import { firebaseAuth } from '@/lib/firebase';

import { AuthSessionContext } from '../context';

export const AuthProvider = ({ children }: PropsWithChildren) => {
  const queryClient = useQueryClient();

  const [session] = useState(() => new AuthSessionService(queryClient));

  const [initialized, setInitialized] = useState(false);

  useEffect(() => {
    const unregisterAuthTokenResolver = registerAuthTokenResolver(async () => {
      await firebaseAuth.authStateReady();

      const principal = firebaseAuth.currentUser;
      const generation = session.getGeneration();

      if (!principal || !session.canAuthenticateRequests()) {
        return null;
      }

      const token = await principal.getIdToken();

      if (
        firebaseAuth.currentUser !== principal ||
        session.getGeneration() !== generation ||
        !session.canAuthenticateRequests()
      ) {
        return null;
      }

      return token;
    });

    let stopSession: () => void;

    try {
      stopSession = session.start();
    } catch (error) {
      unregisterAuthTokenResolver();
      throw error;
    }

    setInitialized(true);

    return () => {
      try {
        stopSession();
      } finally {
        unregisterAuthTokenResolver();
      }
    };
  }, [session]);

  if (!initialized) {
    return <AuthLoading />;
  }

  return <AuthSessionContext.Provider value={session}>{children}</AuthSessionContext.Provider>;
};
