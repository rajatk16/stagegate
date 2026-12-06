import type { VerifiedFirebaseIdentity } from '../types';

export interface AuthenticationProvider<TIdentity = VerifiedFirebaseIdentity> {
  verifyIdToken(idToken: string): Promise<TIdentity>;
}
