import { randomUUID } from 'node:crypto';

import { HttpStatus, Injectable } from '@nestjs/common';
import { Timestamp, Transaction } from 'firebase-admin/firestore';

import {
  AccountErrorCode,
  EmailChangeStatus,
  PendingEmailChange,
  ReconcileEmailChangeResponse,
} from '@stagegate/contracts';

import { FirebaseService } from '../../firebase';
import { firebaseUidKey, identityEmailKey } from '../../users';
import { ACCOUNT_COLLECTION, EMAIL_CHANGE_COLLECTIONS, EMAIL_CHANGE_CONFIG } from '../constants';
import { EmailRecoveryDecision } from '../enums';
import { AccountError, accountNotFound } from '../errors';
import {
  assertEmailChangeAllowed,
  assertEmailChanged,
  assertNoPendingEmailChange,
  isTerminalEmailChange,
  resolveEmailChangeStatus,
} from '../policies';
import { resolveEmailRecovery } from '../policies/emailRecovery.policy';
import {
  AccountDocument,
  AccountIdentity,
  EmailChangeDocument,
  EmailReservationDocument,
} from '../types';

@Injectable()
export class AccountEmailRepository {
  constructor(private readonly firebaseService: FirebaseService) {}

  private get db() {
    return this.firebaseService.firestore;
  }

  private userRef = (userId: string) => this.db.collection(ACCOUNT_COLLECTION.USERS).doc(userId);

  private requestRef = (userId: string) =>
    this.db.collection(EMAIL_CHANGE_COLLECTIONS.REQUESTS).doc(userId);

  private emailRef = (email: string) =>
    this.db.collection(EMAIL_CHANGE_COLLECTIONS.EMAILS).doc(identityEmailKey(email));

  private reservationRef = (email: string) =>
    this.db.collection(EMAIL_CHANGE_COLLECTIONS.RESERVATIONS).doc(identityEmailKey(email));

  private auditRef = () => this.db.collection(ACCOUNT_COLLECTION.AUDIT_EVENTS).doc();

  private resolveUser = async (
    tx: Transaction,
    identity: AccountIdentity,
  ): Promise<AccountDocument> => {
    const mapping = await tx.get(
      this.db.collection(ACCOUNT_COLLECTION.AUTH_USERS).doc(firebaseUidKey(identity.uid)),
    );

    const mappingData = mapping.data() as Partial<Record<'userId', unknown>> | undefined;

    const { userId } = mappingData ?? {};

    if (typeof userId !== 'string' || !userId || userId.includes('/')) {
      throw accountNotFound();
    }

    const snapshot = await tx.get(this.userRef(userId));

    if (!snapshot.exists) {
      throw accountNotFound();
    }

    const user = snapshot.data() as AccountDocument;

    if (user.id !== userId) {
      throw this.invalidState();
    }

    return user;
  };

  private invalidState = (): AccountError =>
    new AccountError(
      HttpStatus.INTERNAL_SERVER_ERROR,
      AccountErrorCode.EMAIL_CHANGE_STATE_INVALID,
      'Account email state could not be verified.',
    );

  private identityMismatch = (): AccountError =>
    new AccountError(
      HttpStatus.CONFLICT,
      AccountErrorCode.EMAIL_CHANGE_IDENTITY_MISMATCH,
      'Account email could not be reconciled.',
    );

  private emailUnavailable = (): AccountError =>
    new AccountError(
      HttpStatus.CONFLICT,
      AccountErrorCode.EMAIL_ALREADY_IN_USE,
      'This email address is unavailable.',
    );

  private toDto = (change: EmailChangeDocument): PendingEmailChange => ({
    requestId: change.requestId,
    previousEmail: change.previousEmail,
    requestedEmail: change.requestedEmail,
    status: resolveEmailChangeStatus(change),
    requestedAt: change.requestedAt.toDate().toISOString(),
    expiresAt: change.expiresAt.toDate().toISOString(),
  });

  getStatus = async (identity: AccountIdentity): Promise<PendingEmailChange | null> =>
    this.db.runTransaction(async (tx) => {
      const user = await this.resolveUser(tx, identity);

      assertEmailChangeAllowed(user.status);

      const snapshot = await tx.get(this.requestRef(user.id));

      if (!snapshot.exists) {
        if (user.email !== identity.email) {
          throw this.identityMismatch();
        }

        return null;
      }

      const change = snapshot.data() as EmailChangeDocument;

      if (change.userId !== user.id || change.firebaseUid !== identity.uid) {
        throw this.invalidState();
      }

      if (isTerminalEmailChange(change.status)) {
        return null;
      }

      return this.toDto(change);
    });

  request = async (
    identity: AccountIdentity,
    requestedEmail: string,
  ): Promise<PendingEmailChange> => {
    const requestId = randomUUID();
    const auditRef = this.auditRef();

    return this.db.runTransaction(async (tx) => {
      const user = await this.resolveUser(tx, identity);

      assertEmailChangeAllowed(user.status);

      if (user.email !== identity.email) {
        throw this.identityMismatch();
      }

      if (user.sessionValidAfter && identity.authenticatedAt < user.sessionValidAfter) {
        throw new AccountError(
          HttpStatus.UNAUTHORIZED,
          AccountErrorCode.ACCOUNT_FRESH_AUTHENTICATION_REQUIRED,
          'Sign in again to continue.',
        );
      }

      assertEmailChanged(user.email, requestedEmail);

      const requestRef = this.requestRef(user.id);

      const emailRef = this.emailRef(requestedEmail);

      const reservationRef = this.reservationRef(requestedEmail);

      const [requestSnapshot, emailSnapshot, reservationSnapshot] = await tx.getAll(
        requestRef,
        emailRef,
        reservationRef,
      );

      const existing = requestSnapshot?.exists
        ? (requestSnapshot.data() as EmailChangeDocument)
        : null;

      if (existing && (existing.userId !== user.id || existing.firebaseUid !== identity.uid)) {
        throw this.invalidState();
      }

      if (
        existing &&
        !isTerminalEmailChange(existing.status) &&
        existing.requestedEmail === requestedEmail
      ) {
        const reservation = reservationSnapshot?.data() as EmailReservationDocument | undefined;

        if (
          !reservation ||
          reservation.userId !== user.id ||
          reservation.requestId !== existing.requestId ||
          reservation.firebaseUid !== identity.uid ||
          emailSnapshot?.exists
        ) {
          throw this.invalidState();
        }

        return this.toDto(existing);
      }

      assertNoPendingEmailChange(existing);

      if (emailSnapshot?.exists || reservationSnapshot?.exists) {
        throw this.emailUnavailable();
      }

      const now = Timestamp.now();

      const change: EmailChangeDocument = {
        requestId,
        userId: user.id,
        firebaseUid: identity.uid,
        previousEmail: user.email,
        requestedEmail,
        status: EmailChangeStatus.PENDING_VERIFICATION,
        requestedAt: now,
        expiresAt: Timestamp.fromMillis(now.toMillis() + EMAIL_CHANGE_CONFIG.REQUEST_TTL_MS),
        completedAt: null,
      };

      const reservation: EmailReservationDocument = {
        requestId,
        userId: user.id,
        firebaseUid: identity.uid,
        createdAt: now,
      };

      tx.set(requestRef, change);

      tx.create(reservationRef, reservation);

      tx.create(auditRef, {
        userId: user.id,
        requestId,
        action: 'ACCOUNT_EMAIL_CHANGE_REQUESTED',
        createdAt: now,
      });

      return this.toDto(change);
    });
  };

  reconcile = async (identity: AccountIdentity): Promise<ReconcileEmailChangeResponse> => {
    const auditRef = this.auditRef();

    return this.db.runTransaction(async (tx) => {
      const user = await this.resolveUser(tx, identity);

      assertEmailChangeAllowed(user.status);

      const requestRef = this.requestRef(user.id);

      const requestSnapshot = await tx.get(requestRef);

      const change = requestSnapshot.exists
        ? (requestSnapshot.data() as EmailChangeDocument)
        : null;

      if (user.email === identity.email) {
        return {
          email: user.email,
          changed: false,
          requiresSignIn:
            typeof user.sessionValidAfter === 'number' &&
            identity.authenticatedAt < user.sessionValidAfter,
        };
      }

      if (!change) {
        throw new AccountError(
          HttpStatus.CONFLICT,
          AccountErrorCode.EMAIL_CHANGE_NOT_FOUND,
          'No matching email-change request exists.',
        );
      }

      if (
        change.userId !== user.id ||
        change.firebaseUid !== identity.uid ||
        change.previousEmail !== user.email ||
        change.requestedEmail !== identity.email ||
        isTerminalEmailChange(change.status)
      ) {
        throw this.identityMismatch();
      }

      const oldEmailRef = this.emailRef(change.previousEmail);

      const newEmailRef = this.emailRef(change.requestedEmail);

      const reservationRef = this.reservationRef(change.requestedEmail);

      const [oldEmailSnapshot, newEmailSnapshot, reservationSnapshot] = await tx.getAll(
        oldEmailRef,
        newEmailRef,
        reservationRef,
      );

      if (!oldEmailSnapshot?.exists || oldEmailSnapshot.data()?.['userId'] !== user.id) {
        throw this.invalidState();
      }

      if (newEmailSnapshot?.exists) {
        throw this.emailUnavailable();
      }

      const reservation = reservationSnapshot?.data() as EmailReservationDocument | undefined;

      if (
        !reservation ||
        reservation.userId !== user.id ||
        reservation.firebaseUid !== identity.uid ||
        reservation.requestId !== change.requestId
      ) {
        throw this.invalidState();
      }

      const now = Timestamp.now();

      const sessionValidAfter = Math.max(
        user.sessionValidAfter ?? 0,
        Math.floor(now.toMillis() / 1000) + 1,
      );

      tx.create(newEmailRef, {
        ...oldEmailSnapshot.data(),
        userId: user.id,
        email: change.requestedEmail,
        updatedAt: now,
      });

      tx.delete(oldEmailRef);

      tx.update(this.userRef(user.id), {
        email: change.requestedEmail,
        updatedAt: now,
        version: user.version + 1,
        sessionValidAfter,
      });

      tx.update(requestRef, {
        status: EmailChangeStatus.COMPLETED,
        completedAt: now,
      });

      tx.delete(reservationRef);

      tx.create(auditRef, {
        userId: user.id,
        requestId: change.requestId,
        action: 'ACCOUNT_EMAIL_CHANGED',
        createdAt: now,
      });

      return {
        email: change.requestedEmail,
        changed: true,
        requiresSignIn: true,
      };
    });
  };

  reconcileRecoveredEmail = async (
    identity: AccountIdentity,
  ): Promise<ReconcileEmailChangeResponse> => {
    const auditRef = this.auditRef();

    return this.db.runTransaction(async (tx) => {
      const user = await this.resolveUser(tx, identity);

      assertEmailChangeAllowed(user.status);

      const requestRef = this.requestRef(user.id);

      const snapshot = await tx.get(requestRef);

      const change = snapshot.data() as EmailChangeDocument | undefined;

      const decision = resolveEmailRecovery({
        userId: user.id,
        firebaseUid: identity.uid,
        userStatus: user.status,
        persistedEmail: user.email,
        verifiedEmail: identity.email,
        change: change ?? null,
      });

      if (decision === EmailRecoveryDecision.ALREADY_SYNCHRONIZED) {
        return {
          email: user.email,
          changed: false,
          requiresSignIn: identity.authenticatedAt < (user.sessionValidAfter ?? 0),
        };
      }

      if (!change || decision !== EmailRecoveryDecision.REVERSE_RECONCILIATION) {
        throw new AccountError(
          HttpStatus.CONFLICT,
          AccountErrorCode.EMAIL_RECOVERY_REQUIRED,
          'Your account requires assisted email recovery.',
        );
      }

      const currentEmailRef = this.emailRef(user.email);
      const restoredEmailRef = this.emailRef(identity.email);
      const restoredReservationRef = this.reservationRef(identity.email);

      const [currentMapping, restoredMapping, restoredReservation] = await tx.getAll(
        currentEmailRef,
        restoredEmailRef,
        restoredReservationRef,
      );

      if (currentMapping?.data()?.['userId'] !== user.id) {
        throw this.invalidState();
      }

      if (restoredMapping?.exists || restoredReservation?.exists) {
        throw new AccountError(
          HttpStatus.CONFLICT,
          AccountErrorCode.EMAIL_RECOVERY_CONFLICT,
          'The previous email cannot be restored automatically.',
        );
      }

      const now = Timestamp.now();

      tx.create(restoredEmailRef, {
        ...currentMapping.data(),
        userId: user.id,
        email: identity.email,
        updatedAt: now,
      });

      tx.delete(currentEmailRef);

      tx.update(this.userRef(user.id), {
        email: identity.email,
        version: user.version + 1,
        updatedAt: now,
        sessionValidAfter: Math.max(
          user.sessionValidAfter ?? 0,
          Math.floor(now.toMillis() / 1000) + 1,
        ),
      });

      tx.update(requestRef, {
        status: EmailChangeStatus.RECOVERED,
        completedAt: now,
      });

      tx.create(auditRef, {
        userId: user.id,
        requestId: change.requestId,
        action: 'ACCOUNT_EMAIL_RECOVERED',
        createdAt: now,
      });

      return {
        email: identity.email,
        changed: true,
        requiresSignIn: true,
      };
    });
  };

  classifyRecovery = async (identity: AccountIdentity): Promise<EmailRecoveryDecision> =>
    this.db.runTransaction(async (tx) => {
      const user = await this.resolveUser(tx, identity);

      const snapshot = await tx.get(this.requestRef(user.id));

      return resolveEmailRecovery({
        userId: user.id,
        firebaseUid: identity.uid,
        userStatus: user.status,
        persistedEmail: user.email,
        verifiedEmail: identity.email,
        change: (snapshot.data() as EmailChangeDocument | undefined) ?? null,
      });
    });
}
