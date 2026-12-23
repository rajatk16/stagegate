import { useEffect } from 'react';

import { useAuthSession } from './useAuthSession';
import { useAuthStore } from './useAuthStore';

const REVALIDATION_INTERVAL_MS = 5 * 60 * 1000;

const MIN_REVALIDATION_INTERVAL_MS = 30 * 1000;

export const useSessionRevalidation = () => {
  const session = useAuthSession();

  useEffect(() => {
    let lastAttempt = 0;
    let running = false;

    const revalidate = async () => {
      if (
        running ||
        document.visibilityState !== 'visible' ||
        useAuthStore.getState().state.status !== 'AUTHENTICATED'
      ) {
        return;
      }

      const now = Date.now();

      if (now - lastAttempt < MIN_REVALIDATION_INTERVAL_MS) {
        return;
      }

      running = true;

      lastAttempt = now;

      try {
        await session.revalidateSession();
      } finally {
        running = false;
      }
    };

    const handleFocus = () => {
      void revalidate();
    };

    window.addEventListener('focus', handleFocus);

    const interval = window.setInterval(handleFocus, REVALIDATION_INTERVAL_MS);

    return () => {
      window.removeEventListener('focus', handleFocus);

      document.removeEventListener('visibilitychange', handleFocus);

      window.clearInterval(interval);
    };
  }, [session]);
};
