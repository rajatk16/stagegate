import { useAuthStore } from '@/features/auth';

import type { AuthenticatedUser } from '@stagegate/contracts';

export const useNavigationUser = (): AuthenticatedUser | null =>
  useAuthStore((state) => (state.state.status === 'AUTHENTICATED' ? state.state.user : null));
