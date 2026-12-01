import { Injectable } from "@nestjs/common";
import { Auth, DecodedIdToken, UserRecord } from "firebase-admin/auth";

import { AuthenticationErrorCode } from "@stagegate/contracts";

import { FirebaseService } from "../../../firebase/services/firebase.service";
import { Email } from "../../../users/domain/valueObjects/email.vo";
import { AuthenticationError } from "../../domain/errors/authentication.errors";
import { AuthenticationProvider } from "../../domain/models/authenticationProvider";
import { VerifiedFirebaseIdentity } from "../../domain/models/verifiedFirebaseIdentity";
import { assertIdTokenFormat, resolveSignInProvider } from "../../domain/policies/authentication.policy";

import { mapFirebaseAuthenticationError } from "./firebaseAuthError.mapper";

@Injectable()
export class FirebaseAuthenticationAdapter implements AuthenticationProvider {
  constructor(private readonly firebase: FirebaseService) {}

  private get auth(): Auth {
    return this.firebase.auth;
  }

  async verifyIdToken(idToken: string): Promise<VerifiedFirebaseIdentity> {
    assertIdTokenFormat(idToken);

    try {
      const decodedToken = await this.auth.verifyIdToken(idToken, true);

      this.assertTokenIdentity(decodedToken);

      const signInProvider = resolveSignInProvider(decodedToken.firebase.sign_in_provider);

      const account = await this.auth.getUser(decodedToken.uid);

      this.assertAccount(account, decodedToken)

      const email = this.resolveVerifiedEmail(decodedToken, account);

      const identity = Object.freeze({
        uid: decodedToken.uid,
        email,
        emailVerified: true,
        displayName: this.normalizeDisplayName(account.displayName),
        avatarUrl: this.normalizeAvatarUrl(account.photoURL),
        signInProvider,
        issuedAt: decodedToken.iat,
        expiresAt: decodedToken.exp,
        authenticatedAt: decodedToken.auth_time,
        verifiedAt: Math.floor(Date.now() / 1000)
      });

      return identity as VerifiedFirebaseIdentity;
    } catch (error) {
      throw mapFirebaseAuthenticationError(error);
    }
  }

  private assertTokenIdentity(token: DecodedIdToken): void {
    if (typeof token.uid !== 'string' || token.uid.length === 0 || token.uid.length > 128 || token.uid.trim().length === 0 || token.sub !== token.uid) {
      throw new AuthenticationError(AuthenticationErrorCode.INVALID_IDENTITY);
    }

    if (typeof token.firebase !== 'object') {
      throw new AuthenticationError(AuthenticationErrorCode.INVALID_IDENTITY)
    }

    if (token.firebase.tenant !== undefined) {
      throw new AuthenticationError(
        AuthenticationErrorCode.INVALID_IDENTITY,
      );
    }

    this.assertTimestamp(token.iat);
    this.assertTimestamp(token.exp);
    this.assertTimestamp(token.auth_time);

    if (token.exp <= token.iat || token.auth_time > token.iat) {
      throw new AuthenticationError(AuthenticationErrorCode.INVALID_IDENTITY)
    }
  }

  private assertTimestamp(
    value: unknown
  ): asserts value is number {
    if (
      typeof value !== 'number' || !Number.isSafeInteger(value) || value <= 0
    ) {
      throw new AuthenticationError(AuthenticationErrorCode.INVALID_IDENTITY)
    }
  }

  private assertAccount(account: UserRecord, token: DecodedIdToken): void {
    if (account.uid !== token.uid) {
      throw new AuthenticationError(AuthenticationErrorCode.INVALID_IDENTITY);
    }

    if (account.disabled) {
      throw new AuthenticationError(AuthenticationErrorCode.ACCOUNT_DISABLED);
    }

    if (account.tenantId !== undefined) {
      throw new AuthenticationError(AuthenticationErrorCode.INVALID_IDENTITY);
    }

    if (account.tokensValidAfterTime) {
      const validAfterMilliseconds = Date.parse(account.tokensValidAfterTime);

      if (!Number.isFinite(validAfterMilliseconds)) {
        throw new AuthenticationError(AuthenticationErrorCode.AUTHENTICATION_UNAVAILABLE);
      }

      if (token.auth_time * 1000 < validAfterMilliseconds) {
        throw new AuthenticationError(AuthenticationErrorCode.ID_TOKEN_REVOKED);
      }
    }

    if (token.exp <= Math.floor(Date.now() / 1000)) {
      throw new AuthenticationError(AuthenticationErrorCode.ID_TOKEN_EXPIRED);
    }
  }

  private resolveVerifiedEmail(token: DecodedIdToken, account: UserRecord): string {
    if (
      typeof token.email !== 'string' ||
      token.email.trim().length === 0 ||
      typeof account.email !== 'string' ||
      account.email.trim().length === 0
    ) {
      throw new AuthenticationError(AuthenticationErrorCode.EMAIL_REQUIRED);
    }

    if (token.email_verified !== true || !account.emailVerified) {
      throw new AuthenticationError(AuthenticationErrorCode.EMAIL_NOT_VERIFIED);
    }

    const tokenEmail = this.normalizeEmail(token.email);

    const accountEmail = this.normalizeEmail(account.email);

    if (tokenEmail !== accountEmail) {
      throw new AuthenticationError(AuthenticationErrorCode.IDENTITY_CONFLICT);
    }

    return accountEmail;
  }

  private normalizeEmail(value: string): string {
    try {
      return Email.from(value).toString();
    } catch {
      throw new AuthenticationError(AuthenticationErrorCode.INVALID_IDENTITY);
    }
  }

  private normalizeDisplayName(value: unknown): string | null {
    if (typeof value !== 'string') {
      return null;
    }

    const normalized = value.trim();

    if (
      normalized.length === 0 ||
      Array.from(normalized).length > 100 ||
      // eslint-disable-next-line no-control-regex
      /[\u0000-\u001f\u007f]/u.test(normalized)
    ) {
      return null;
    }

    return normalized;
  }

  private normalizeAvatarUrl(value: unknown): string | null {
    if (typeof value !== 'string' || value.length > 2048) {
      return null;
    }

    try {
      const url = new URL(value);

      if (
        url.protocol !== 'https:' ||
        !url.hostname ||
        url.username ||
        url.password
      ) {
        return null;
      }

      const normalized = url.toString();

      return normalized.length <= 2048 ? normalized : null;
    } catch {
      return null;
    }
  }
}
