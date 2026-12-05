import type { VerifiedFirebaseIdentity } from './verifiedFirebaseIdentity.type';
import type { AuthenticationMode } from '../enums';
import type { AuthenticatedUser } from '@stagegate/contracts';

export interface AuthenticatedUserContext {
  readonly mode: AuthenticationMode.AUTHENTICATED;
  readonly identity: VerifiedFirebaseIdentity;
  readonly user: AuthenticatedUser;
}
