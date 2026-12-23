import { useAuthStore } from './useAuthStore';

export const useAuth = () => {
  const state = useAuthStore((store) => store.state);

  const isAuthenticated = state.status === 'AUTHENTICATED';

  const isLoading =
    state.status === 'INITIALIZING' ||
    state.status === 'RESOLVING' ||
    state.status === 'ACTIVATING';

  return {
    state,
    isAuthenticated,
    isLoading,
    user: state.status === 'AUTHENTICATED' ? state.user : null,
    identity: 'identity' in state ? state.identity : null,
  };
};
