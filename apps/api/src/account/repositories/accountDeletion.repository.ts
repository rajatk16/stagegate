import { randomUUID } from 'node:crypto';

import { HttpStatus, Injectable } from '@nestjs/common';
import { Timestamp, Transaction } from 'firebase-admin/firestore';

import {
  AccountDeletionResponse,
  AccountDeletionStage,
  AccountDeletionStatus,
  AccountErrorCode,
  UserStatus,
} from '@stagegate/contracts';

import { FirebaseService } from '../../firebase';
import { firebaseUidKey, identityEmailKey } from '../../users';
import { DELETION_COLLECTIONS, DELETION_CONFIG } from '../constants';
import {
  AccountError,
  accountNotFound,
  DeletionIntegrityError,
  DeletionLeaseLostError,
} from '../errors';
import { calculateDeletionRetryDelay } from '../policies';
import {
  AccountDeletionJob,
  AccountDocument,
  AccountIdentity,
  ClaimedDeletionJob,
  EmailChangeDocument,
} from '../types';

@Injectable()
export class AccountDeletionRepository {
  constructor(private readonly firebase: FirebaseService) {}

  private get db() {
    return this.firebase.firestore;
  }

  private jobRef = (userId: string) => this.db.collection(DELETION_COLLECTIONS.JOBS).doc(userId);

  private userRef = (userId: string) => this.db.collection(DELETION_COLLECTIONS.USERS).doc(userId);

  private identityRef = (uidKey: string) =>
    this.db.collection(DELETION_COLLECTIONS.AUTH_USERS).doc(uidKey);

  private tombstoneRef = (uidKey: string) =>
    this.db.collection(DELETION_COLLECTIONS.DELETED_IDENTITIES).doc(uidKey);

  private toResponse = (job: AccountDeletionJob): AccountDeletionResponse => ({
    deletionId: job.deletionId,
    status: job.status,
    requestedAt: job.requestedAt.toDate().toISOString(),
  });

  request = async (identity: AccountIdentity): Promise<AccountDeletionResponse> => {
    const uidKey = firebaseUidKey(identity.uid);

    const deletionId = randomUUID();

    return this.db.runTransaction(async (tx) => {
      const identityRef = this.identityRef(uidKey);

      const tombstoneRef = this.tombstoneRef(uidKey);

      const [mapping, tombstone] = await tx.getAll(identityRef, tombstoneRef);

      if (tombstone?.exists) {
        const tombstoneData: Record<string, unknown> | undefined = tombstone.data();
        const userId = tombstoneData?.['userId'];

        if (typeof userId !== 'string') {
          throw new DeletionIntegrityError('INVALID_IDENTITY_TOMBSTONE');
        }

        const existing = await tx.get(this.jobRef(userId));

        if (!existing.exists) {
          throw new DeletionIntegrityError('DELETION_JOB_MISSING');
        }

        const job = existing.data() as AccountDeletionJob;

        if (job.firebaseUidKey !== uidKey || job.deletionId !== tombstoneData?.['deletionId']) {
          throw new DeletionIntegrityError('DELETION_JOB_MISMATCH');
        }

        return this.toResponse(job);
      }

      const userId: unknown = mapping?.data()?.['userId'];

      if (typeof userId !== 'string' || !userId || userId.includes('/')) {
        throw accountNotFound();
      }

      const userRef = this.userRef(userId);
      const jobRef = this.jobRef(userId);

      const deletedUserRef = this.db.collection(DELETION_COLLECTIONS.DELETED_USERS).doc(userId);

      const emailChangeRef = this.db.collection(DELETION_COLLECTIONS.EMAIL_CHANGES).doc(userId);

      const [userSnapshot, jobSnapshot, deletedUserSnapshot, emailChangeSnapshot] = await tx.getAll(
        userRef,
        jobRef,
        deletedUserRef,
        emailChangeRef,
      );

      if (!userSnapshot?.exists) {
        throw accountNotFound();
      }

      if (jobSnapshot?.exists || deletedUserSnapshot?.exists) {
        throw new DeletionIntegrityError('UNEXPECTED_DELETION_STATE');
      }

      const user = userSnapshot.data() as AccountDocument;

      if (user.id !== userId) {
        throw new DeletionIntegrityError('USER_ID_MISMATCH');
      }

      if (user.status !== UserStatus.ACTIVE && user.status !== UserStatus.DEACTIVATED) {
        throw new AccountError(
          HttpStatus.FORBIDDEN,
          AccountErrorCode.ACCOUNT_DELETION_NOT_ALLOWED,
          'This account requires assisted deletion.',
        );
      }

      const now = Timestamp.now();

      const nowSeconds = Math.floor(now.toMillis() / 1000);

      const authAge = nowSeconds - identity.authenticatedAt;

      if (
        !Number.isFinite(authAge) ||
        authAge > DELETION_CONFIG.RECENT_AUTH_MAX_AGE_SECONDS ||
        authAge < -DELETION_CONFIG.AUTH_CLOCK_SKEW_SECONDS ||
        identity.authenticatedAt < (user.sessionValidAfter ?? 0)
      ) {
        throw new AccountError(
          HttpStatus.UNAUTHORIZED,
          AccountErrorCode.ACCOUNT_FRESH_AUTHENTICATION_REQUIRED,
          'Sign in again to delete your account.',
        );
      }

      if (emailChangeSnapshot?.exists) {
        const change = emailChangeSnapshot.data() as EmailChangeDocument;

        if (change.userId !== userId || change.firebaseUid !== identity.uid) {
          throw new DeletionIntegrityError('EMAIL_CHANGE_OWNER_MISMATCH');
        }
      }

      const job: AccountDeletionJob = {
        deletionId,
        userId,
        firebaseUid: identity.uid,
        firebaseUidKey: uidKey,
        status: AccountDeletionStatus.PENDING,
        stage: AccountDeletionStage.DELETE_AUTH_IDENTITY,
        attempts: 0,
        requestedAt: now,
        updatedAt: now,
        nextAttemptAt: now,
        completedAt: null,
        lease: null,
        lastErrorCode: null,
      };

      tx.update(userRef, {
        status: UserStatus.DELETION_PENDING,
        version: user.version + 1,
        updatedAt: now,
        sessionValidAfter: Math.max(user.sessionValidAfter ?? 0, nowSeconds + 1),
      });

      tx.create(jobRef, job);

      tx.create(tombstoneRef, {
        userId,
        deletionId,
        requestedAt: now,
        completedAt: null,
      });

      tx.create(deletedUserRef, {
        deletionId,
        requestedAt: now,
        completedAt: null,
      });

      tx.create(this.db.collection(DELETION_COLLECTIONS.AUDIT_EVENTS).doc(), {
        userId,
        deletionId,
        action: 'ACCOUNT_DELETION_REQUESTED',
        createdAt: now,
      });

      return this.toResponse(job);
    });
  };

  getStatus = async (uid: string): Promise<AccountDeletionResponse | null> => {
    const uidKey = firebaseUidKey(uid);

    const tombstone = await this.tombstoneRef(uidKey).get();

    if (!tombstone.exists) {
      return null;
    }

    const tombstoneData: Record<string, unknown> | undefined = tombstone.data();
    const userId = tombstoneData?.['userId'];

    if (typeof userId !== 'string') {
      throw new DeletionIntegrityError('INVALID_IDENTITY_TOMBSTONE');
    }

    const snapshot = await this.jobRef(userId).get();

    if (!snapshot.exists) {
      throw new DeletionIntegrityError('DELETION_JOB_MISSING');
    }

    const job = snapshot.data() as AccountDeletionJob;

    if (job.firebaseUidKey !== uidKey || job.deletionId !== tombstoneData?.['deletionId']) {
      throw new DeletionIntegrityError('DELETION_JOB_MISMATCH');
    }

    return this.toResponse(job);
  };

  findDueJobs = async (): Promise<string[]> => {
    const now = Timestamp.now();

    const [waiting, abandoned] = await Promise.all([
      this.db
        .collection(DELETION_COLLECTIONS.JOBS)
        .where('status', 'in', [AccountDeletionStatus.PENDING, AccountDeletionStatus.RETRY_WAIT])
        .where('nextAttemptAt', '<=', now)
        .orderBy('nextAttemptAt')
        .limit(DELETION_CONFIG.BATCH_SIZE)
        .get(),
      this.db
        .collection(DELETION_COLLECTIONS.JOBS)
        .where('status', '==', AccountDeletionStatus.RUNNING)
        .where('lease.expiresAt', '<=', now)
        .orderBy('lease.expiresAt')
        .limit(DELETION_CONFIG.BATCH_SIZE)
        .get(),
    ]);
    return [
      ...new Set([...waiting.docs.map((doc) => doc.id), ...abandoned.docs.map((doc) => doc.id)]),
    ];
  };

  claim = async (userId: string, workerId: string): Promise<ClaimedDeletionJob | null> => {
    const token = randomUUID();

    return this.db.runTransaction(async (tx) => {
      const ref = this.jobRef(userId);

      const snapshot = await tx.get(ref);

      if (!snapshot.exists) {
        return null;
      }

      const job = snapshot.data() as AccountDeletionJob;

      const now = Timestamp.now();

      const waiting =
        (job.status === AccountDeletionStatus.PENDING ||
          job.status === AccountDeletionStatus.RETRY_WAIT) &&
        job.nextAttemptAt.toMillis() <= now.toMillis();

      const abandoned =
        job.status === AccountDeletionStatus.RUNNING &&
        job.lease !== null &&
        job.lease.expiresAt.toMillis() <= now.toMillis();

      if (!waiting && !abandoned) {
        return null;
      }

      if (
        job.attempts >= DELETION_CONFIG.MAX_ATTEMPTS_PER_STAGE ||
        !job.firebaseUid ||
        job.stage === AccountDeletionStage.COMPLETED
      ) {
        tx.update(ref, {
          status: AccountDeletionStatus.MANUAL_REVIEW,
          lease: null,
          updatedAt: now,
          lastErrorCode: 'DELETION_ATTEMPTS_EXHAUSTED',
        });

        return null;
      }

      const lease = {
        workerId,
        token,
        expiresAt: Timestamp.fromMillis(now.toMillis() + DELETION_CONFIG.LEASE_DURATION_MS),
      };

      const claimed: ClaimedDeletionJob = {
        ...job,
        firebaseUid: job.firebaseUid,
        status: AccountDeletionStatus.RUNNING,
        attempts: job.attempts + 1,
        updatedAt: now,
        lease,
      };

      tx.update(ref, {
        status: claimed.status,
        attempts: claimed.attempts,
        updatedAt: now,
        lease,
      });

      return claimed;
    });
  };

  private requireLease = async (
    tx: Transaction,
    claimed: ClaimedDeletionJob,
  ): Promise<AccountDeletionJob> => {
    const snapshot = await tx.get(this.jobRef(claimed.userId));

    if (!snapshot.exists) {
      throw new DeletionLeaseLostError();
    }

    const job = snapshot.data() as AccountDeletionJob;

    if (
      job.status !== AccountDeletionStatus.RUNNING ||
      job.deletionId !== claimed.deletionId ||
      job.stage !== claimed.stage ||
      job.lease?.token !== claimed.lease.token ||
      job.lease.expiresAt.toMillis() <= Date.now()
    ) {
      throw new DeletionLeaseLostError();
    }

    return job;
  };

  renewLease = async (claimed: ClaimedDeletionJob): Promise<void> => {
    await this.db.runTransaction(async (tx) => {
      await this.requireLease(tx, claimed);

      tx.update(this.jobRef(claimed.userId), {
        'lease.expiresAt': Timestamp.fromMillis(Date.now() + DELETION_CONFIG.LEASE_DURATION_MS),
        updatedAt: Timestamp.now(),
      });
    });
  };

  advance = async (claimed: ClaimedDeletionJob, nextStage: AccountDeletionStage): Promise<void> => {
    const allowedNext: Partial<Record<AccountDeletionStage, AccountDeletionStage>> = {
      [AccountDeletionStage.DELETE_AUTH_IDENTITY]: AccountDeletionStage.DELETE_STORAGE,
      [AccountDeletionStage.DELETE_STORAGE]: AccountDeletionStage.DELETE_PERSONAL_DATA,
      [AccountDeletionStage.DELETE_PERSONAL_DATA]: AccountDeletionStage.FINALIZE,
    };

    if (allowedNext[claimed.stage] !== nextStage) {
      throw new DeletionIntegrityError('INVALID_DELETION_STAGE_TRANSITION');
    }

    await this.db.runTransaction(async (tx) => {
      await this.requireLease(tx, claimed);

      const now = Timestamp.now();

      tx.update(this.jobRef(claimed.userId), {
        stage: nextStage,
        status: AccountDeletionStatus.PENDING,
        attempts: 0,
        nextAttemptAt: now,
        updatedAt: now,
        lease: null,
        lastErrorCode: null,
      });
    });
  };

  fail = async (
    claimed: ClaimedDeletionJob,
    erorrCode: string,
    permanent: boolean,
  ): Promise<void> => {
    await this.db.runTransaction(async (tx) => {
      const job = await this.requireLease(tx, claimed);

      const manualReview = permanent || job.attempts >= DELETION_CONFIG.MAX_ATTEMPTS_PER_STAGE;

      const now = Timestamp.now();

      tx.update(this.jobRef(claimed.userId), {
        status: manualReview
          ? AccountDeletionStatus.MANUAL_REVIEW
          : AccountDeletionStatus.RETRY_WAIT,
        nextAttemptAt: Timestamp.fromMillis(
          now.toMillis() + calculateDeletionRetryDelay(job.attempts),
        ),
        updatedAt: now,
        lease: null,
        lastErrorCode: erorrCode,
      });
    });
  };

  finalize = async (claimed: ClaimedDeletionJob): Promise<void> => {
    await this.db.runTransaction(async (tx) => {
      const job = await this.requireLease(tx, claimed);

      if (job.stage !== AccountDeletionStage.FINALIZE) {
        throw new DeletionIntegrityError('INVALID_FINALIZATION_STAGE');
      }

      const userRef = this.userRef(job.userId);

      const identityRef = this.identityRef(job.firebaseUidKey);

      const tombstoneRef = this.tombstoneRef(job.firebaseUidKey);

      const deletedUserRef = this.db.collection(DELETION_COLLECTIONS.DELETED_USERS).doc(job.userId);

      const changeRef = this.db.collection(DELETION_COLLECTIONS.EMAIL_CHANGES).doc(job.userId);

      const [
        userSnapshot,
        identitySnapshot,
        tombstoneSnapshot,
        deletedUserSnapshot,
        changeSnapshot,
      ] = await tx.getAll(userRef, identityRef, tombstoneRef, deletedUserRef, changeRef);

      const user = userSnapshot?.data() as AccountDocument | undefined;

      if (!user || user.id !== job.userId || user.status !== UserStatus.DELETION_PENDING) {
        throw new DeletionIntegrityError('INVALID_DELETION_USER_STATE');
      }

      if (
        identitySnapshot?.data()?.['userId'] !== job.userId ||
        tombstoneSnapshot?.data()?.['deletionId'] !== job.deletionId ||
        tombstoneSnapshot.data()?.['userId'] !== job.userId ||
        deletedUserSnapshot?.data()?.['deletionId'] !== job.deletionId
      ) {
        throw new DeletionIntegrityError('DELETION_OWNERSHIP_MISMATCH');
      }

      const change = changeSnapshot?.data() as EmailChangeDocument | undefined;

      if (change && (change.userId !== job.userId || change.firebaseUid !== job.firebaseUid)) {
        throw new DeletionIntegrityError('EMAIL_CHANGE_OWNER_MISMATCH');
      }

      const emailRef = this.db
        .collection(DELETION_COLLECTIONS.USER_EMAILS)
        .doc(identityEmailKey(user.email));

      const emailSnapshot = await tx.get(emailRef);

      const reservations = await tx.get(
        this.db
          .collection(DELETION_COLLECTIONS.EMAIL_RESERVATIONS)
          .where('userId', '==', job.userId)
          .limit(101),
      );

      if (reservations.size > 100) {
        throw new DeletionIntegrityError('UNEXPECTED_RESERVATION_COUNT');
      }

      for (const reservation of reservations.docs) {
        if (reservation.data()['firebaseUid'] !== job.firebaseUid) {
          throw new DeletionIntegrityError('RESERVATION_OWNER_MISMATCH');
        }
      }

      if (emailSnapshot.exists && emailSnapshot.data()?.['userId'] !== job.userId) {
        throw new DeletionIntegrityError('EMAIL_MAPPING_OWNER_MISMATCH');
      }

      const now = Timestamp.now();

      if (emailSnapshot.exists) {
        tx.delete(emailRef);
      }

      for (const reservation of reservations.docs) {
        tx.delete(reservation.ref);
      }

      tx.delete(changeRef);
      tx.delete(identityRef);
      tx.delete(userRef);

      tx.update(tombstoneRef, {
        completedAt: now,
      });

      tx.update(deletedUserRef, {
        completedAt: now,
      });

      tx.update(this.jobRef(job.userId), {
        firebaseUid: null,
        status: AccountDeletionStatus.COMPLETED,
        stage: AccountDeletionStage.COMPLETED,
        completedAt: now,
        updatedAt: now,
        lease: null,
        lastErrorCode: null,
      });

      tx.create(this.db.collection(DELETION_COLLECTIONS.AUDIT_EVENTS).doc(), {
        userId: job.userId,
        deletionId: job.deletionId,
        action: 'ACCOUNT_DELETION_COMPLETED',
        createdAt: now,
      });
    });
  };

  resumeManualReview = async (userId: string, operatorId: string): Promise<boolean> =>
    this.db.runTransaction(async (tx) => {
      const ref = this.jobRef(userId);

      const snapshot = await tx.get(ref);

      if (!snapshot.exists) {
        return false;
      }

      const job = snapshot.data() as AccountDeletionJob;

      if (job.status !== AccountDeletionStatus.MANUAL_REVIEW) {
        return false;
      }

      const user = await tx.get(this.userRef(userId));

      const tombstone = await tx.get(this.tombstoneRef(job.firebaseUidKey));

      if (
        user.data()?.['status'] !== UserStatus.DELETION_PENDING ||
        tombstone.data()?.['deletionId'] !== job.deletionId ||
        !job.firebaseUid
      ) {
        throw new DeletionIntegrityError('INVALID_DELETION_RECOVERY_STATE');
      }

      const now = Timestamp.now();

      tx.update(ref, {
        status: AccountDeletionStatus.PENDING,
        attempts: 0,
        lease: null,
        nextAttemptAt: now,
        updatedAt: now,
        lastErrorCode: null,
      });

      tx.create(this.db.collection(DELETION_COLLECTIONS.AUDIT_EVENTS).doc(), {
        userId,
        deletionId: job.deletionId,
        operatorId,
        action: 'ACCOUNT_DELETION_RESUMED',
        createdAt: now,
      });

      return true;
    });
}
