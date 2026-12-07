import { useRef, useState } from 'react';

import { normalizeAuthError } from '../lib';

export const useAuthAction = () => {
  const running = useRef(false);

  const [pending, setPending] = useState(false);

  const [error, setError] = useState<string | null>(null);

  const run = async (action: () => Promise<void>): Promise<boolean> => {
    if (running.current) {
      return false;
    }

    running.current = true;

    setPending(true);

    setError(null);

    try {
      await action();

      return true;
    } catch (cause) {
      setError(normalizeAuthError(cause).message);

      return false;
    } finally {
      running.current = false;

      setPending(false);
    }
  };

  return {
    pending,
    error,
    run,
    clearError: () => {
      setError(null);
    },
  };
};
