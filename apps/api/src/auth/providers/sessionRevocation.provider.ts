export interface SessionRevocationProvider {
  revokeAll(firebaseUid: string): Promise<void>;
}
