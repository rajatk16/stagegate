import type { AuthenticatedUserContext } from './authenticatedUserContext.type';
import type { IdentityOnlyContext } from './identityOnlyContext.type';

export type RequestAuthenticationContext = IdentityOnlyContext | AuthenticatedUserContext;
