import { useQueryClient } from '@tanstack/react-query';
import { useEffect, useState, type PropsWithChildren } from 'react';

import { registerAuthTokenResolver } from '@/api/authTokenProvider';
import { AuthLoading, AuthSessionService } from '@/features/auth';
import { firebaseAuth } from '@/lib/firebase';

import { AuthSessionContext } from '../context';

export function AuthProvider({ children }: PropsWithChildren) {
  const queryClient = useQueryClient();

  const [session] = useState(() => new AuthSessionService(queryClient));

  const [initialized, setInitialized] = useState(false);

  useEffect(() => {
    const unregisterAuthTokenResolver = registerAuthTokenResolver(async () => {
      await firebaseAuth.authStateReady();

      return firebaseAuth.currentUser?.getIdToken() ?? null;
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
}
