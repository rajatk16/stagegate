import type { VerifiedFirebaseIdentity } from './verifiedFirebaseIdentity';

export interface AuthenticationProvider<TIdentity = VerifiedFirebaseIdentity> {
  verifyIdToken(idToken: string): Promise<TIdentity>;
}
