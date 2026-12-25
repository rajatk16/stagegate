import { DELETION_CONFIG } from '../constants';

export const calculateDeletionRetryDelay = (attempts: number, random = Math.random): number => {
  const exponent = Math.max(0, Math.min(attempts - 1, 20));

  const delay = Math.min(
    DELETION_CONFIG.MAX_RETRY_DELAY_MS,
    DELETION_CONFIG.INITIAL_RETRY_RELAY_MS * 2 ** exponent,
  );

  return Math.floor(delay * (0.5 + random() * 0.5));
};
