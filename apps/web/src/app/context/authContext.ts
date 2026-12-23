import { createContext } from 'react';

import type { AuthSessionService } from '@/features/auth';

export const AuthSessionContext = createContext<AuthSessionService | null>(null);
