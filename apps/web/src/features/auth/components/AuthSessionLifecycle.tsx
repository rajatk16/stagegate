import { useSessionRevalidation } from '../hooks';

export const AuthSessionLifecycle = () => {
  useSessionRevalidation();

  return null;
};
