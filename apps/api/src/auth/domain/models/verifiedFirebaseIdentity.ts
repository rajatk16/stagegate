export enum FirebaseSignInProvider {
  PASSWORD = 'password',
  GOOGLE = 'google.com',
}

declare const verifiedIdentityBrand: unique symbol;

export interface VerifiedFirebaseIdentity {
  readonly [verifiedIdentityBrand]: true;
  readonly uid: string;
  readonly email: string;
  readonly emailVerified: true;
  readonly displayName: string | null;
  readonly avatarUrl: string | null;
  readonly signInProvider: FirebaseSignInProvider;
  readonly issuedAt: number;
  readonly expiresAt: number;
  readonly authenticatedAt: number;
  readonly verifiedAt: number;
}
