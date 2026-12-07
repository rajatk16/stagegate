export interface FirebaseIdentitySummary {
  readonly uid: string;
  readonly email: string | null;
  readonly emailVerified: boolean;
  readonly providers: readonly string[];
}
