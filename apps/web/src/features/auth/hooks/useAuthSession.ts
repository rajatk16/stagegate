import { useContext } from 'react';

import { AuthSessionContext } from '@/app/context';

export const useAuthSession = () => {
  const service = useContext(AuthSessionContext);

  if (!service) {
    throw new Error('useAuthSession must be used within AuthProvider.');
  }

  return service;
};
