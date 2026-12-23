import type { AuthFailure } from './authFailure';
import type { FirebaseIdentitySummary } from './firebaseIdentitySummary';
import type { AuthenticatedUser } from '@stagegate/contracts';

export type AuthState =
  | {
      status: 'INITIALIZING';
    }
  | {
      status: 'UNAUTHENTICATED';
    }
  | {
      status: 'RESOLVING';
      identity: FirebaseIdentitySummary;
    }
  | {
      status: 'EMAIL_UNVERIFIED';
      identity: FirebaseIdentitySummary;
    }
  | {
      status: 'ACTIVATING';
      identity: FirebaseIdentitySummary;
    }
  | {
      status: 'AUTHENTICATED';
      identity: FirebaseIdentitySummary;
      user: AuthenticatedUser;
    }
  | {
      status: 'BLOCKED';
      identity: FirebaseIdentitySummary;
      error: AuthFailure;
    }
  | {
      status: 'ERROR';
      identity: FirebaseIdentitySummary | null;
      error: AuthFailure;
    };
