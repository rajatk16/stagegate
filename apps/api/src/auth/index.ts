export { AuthModule } from './auth.module';
export { AuthenticationService } from './application/authentication.service';
export { AuthenticationError } from './domain/errors/authentication.errors';
export {
  FirebaseSignInProvider,
  type VerifiedFirebaseIdentity,
} from './domain/models/verifiedFirebaseIdentity';
export {
  extractBearerToken,
  extractRequestBearerToken,
  type AuthorizationHeader,
  type AuthenticationHttpRequest,
} from './presentation/http/bearerToken.extractor';
export {
  toAuthenticationHttpException,
  rethrowAuthenticationHttpError,
} from './presentation/http/authentication-http-error.mapper';
