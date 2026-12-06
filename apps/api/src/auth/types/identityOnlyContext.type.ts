import type { VerifiedFirebaseIdentity } from './verifiedFirebaseIdentity.type';
import type { AuthenticationMode } from '../enums';

export interface IdentityOnlyContext {
  readonly mode: AuthenticationMode.IDENTITY_ONLY;
  readonly identity: VerifiedFirebaseIdentity;
}
