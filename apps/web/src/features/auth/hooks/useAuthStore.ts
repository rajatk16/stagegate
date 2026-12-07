import { create } from 'zustand';

import type { AuthState } from '../types';

interface AuthStore {
  state: AuthState;
  transition: (state: AuthState) => void;
  reset: () => void;
}

export const useAuthStore = create<AuthStore>((set) => ({
  state: {
    status: 'INITIALIZING',
  },
  transition: (state) => {
    set({ state });
  },
  reset: () => {
    set({
      state: {
        status: 'UNAUTHENTICATED',
      },
    });
  },
}));
