import { randomUUID } from 'node:crypto';

import { HttpStatus, Injectable } from '@nestjs/common';
import { Timestamp, Transaction } from 'firebase-admin/firestore';

import {
  AccountErrorCode,
  AccountDeletionStage,
  AccountDeletionStatus,
  AccountDetails,
  AccountLifecycleAction,
  AccountLifecycleStatus,
  AccountSessionRevocationStatus,
  UserStatus,
} from '@stagegate/contracts';

import { FirebaseService } from '../../firebase';
import { firebaseUidKey } from '../../users';
import { ACCOUNT_COLLECTION } from '../constants';
import {
  AccountError,
  accountIdentityConflict,
  accountNotFound,
  accountVersionConflict,
  freshAuthenticationRequired,
  sessionRevocationFailed,
  sessionRevocationPending,
} from '../errors';
import { AccountLifecyclePolicy, isTerminalEmailChange } from '../policies';
import {
  AccountDeletionJob,
  AccountDocument,
  EmailChangeDocument,
  AccountIdentity,
  AccountSessionRevocationJob,
} from '../types';

@Injectable()
export class AccountRepository {
  constructor(
    private readonly firebase: FirebaseService,
    private readonly policy: AccountLifecyclePolicy,
  ) {}

  private get db() {
    return this.firebase.firestore;
  }

  private userRef = (userId: string) => this.db.collection(ACCOUNT_COLLECTION.USERS).doc(userId);

  private identityRef = (uid: string) =>
    this.db.collection(ACCOUNT_COLLECTION.AUTH_USERS).doc(firebaseUidKey(uid));

  private revocationRef = (jobId: string) =>
    this.db.collection(ACCOUNT_COLLECTION.SESSION_REVOCATION_JOBS).doc(jobId);

  private auditRef = () => this.db.collection(ACCOUNT_COLLECTION.AUDIT_EVENTS).doc();

  private async resolveIdentity(
    transaction: Transaction,
    identity: AccountIdentity,
  ): Promise<AccountDocument> {
    const mapping = await transaction.get(this.identityRef(identity.uid));

    const userId = mapping.data()?.['userId'] as string;

    if (typeof userId !== 'string' || !userId || userId.includes('/')) {
      throw accountNotFound();
    }

    const snapshot = await transaction.get(this.userRef(userId));

    if (!snapshot.exists) {
      throw accountNotFound();
    }

    const account = snapshot.data() as AccountDocument;

    if (account.id !== userId || account.email !== identity.email) {
      throw accountIdentityConflict();
    }

    return account;
  }

  private getRevocationJob = async (
    tx: Transaction,
    account: AccountDocument,
  ): Promise<AccountSessionRevocationJob | null> => {
    if (!account.sessionRevocationJobId) {
      return null;
    }

    const snapshot = await tx.get(this.revocationRef(account.sessionRevocationJobId));

    if (!snapshot.exists) {
      return null;
    }

    const job = snapshot.data() as AccountSessionRevocationJob;

    if (job.userId !== account.id) {
      throw accountIdentityConflict();
    }

    return job;
  };

  async getAccount(userId: string): Promise<AccountDetails> {
    const snapshot = await this.userRef(userId).get();

    if (!snapshot.exists) {
      throw accountNotFound();
    }

    const account = snapshot.data() as AccountDocument;

    return {
      userId: account.id,
      email: account.email,
      status: account.status,
      version: account.version,
      createdAt: account.createdAt.toDate().toISOString(),
      deactivatedAt: account.deactivatedAt?.toDate().toISOString() ?? null,
    };
  }

  async getLifecycleStatus(identity: AccountIdentity): Promise<AccountLifecycleStatus> {
    return this.db.runTransaction(async (tx) => {
      const account = await this.resolveIdentity(tx, identity);

      const job = await this.getRevocationJob(tx, account);

      const revocationStatus =
        job?.status ??
        (account.status === UserStatus.DEACTIVATED
          ? AccountSessionRevocationStatus.FAILED
          : AccountSessionRevocationStatus.NOT_REQUIRED);

      return {
        status: account.status,
        canReactivate:
          account.status === UserStatus.DEACTIVATED &&
          revocationStatus === AccountSessionRevocationStatus.COMPLETED,
        canDelete: false,
        deactivatedAt: account.deactivatedAt?.toDate().toISOString() ?? null,
        sessionRevocation: {
          status: revocationStatus,
          completedAt: job?.completedAt?.toDate().toISOString() ?? null,
        },
      };
    });
  }

  async deactivate(identity: AccountIdentity, expectedVersion: number): Promise<void> {
    const auditRef = this.auditRef();

    const jobRef = this.db.collection(ACCOUNT_COLLECTION.SESSION_REVOCATION_JOBS).doc();

    await this.db.runTransaction(async (tx) => {
      const account = await this.resolveIdentity(tx, identity);

      this.policy.assertAllowed(account, AccountLifecycleAction.DEACTIVATE);

      if (account.version !== expectedVersion) {
        throw accountVersionConflict();
      }

      if (account.sessionValidAfter && identity.authenticatedAt < account.sessionValidAfter) {
        throw freshAuthenticationRequired();
      }

      const emailChangeSnapshot = await tx.get(
        this.db.collection('accountEmailChanges').doc(account.id),
      );

      const emailChange = emailChangeSnapshot.data() as EmailChangeDocument | undefined;

      if (emailChange && !isTerminalEmailChange(emailChange.status)) {
        throw new AccountError(
          HttpStatus.CONFLICT,
          AccountErrorCode.EMAIL_CHANGE_ALREADY_PENDING,
          'Resolve your pending email change before deactivating your account.',
        );
      }

      const now = Timestamp.now();

      const minimumAuthTime = Math.floor(now.toMillis() / 1000) + 1;

      const job: AccountSessionRevocationJob = {
        userId: account.id,
        firebaseUid: identity.uid,
        status: AccountSessionRevocationStatus.PENDING,
        attempts: 0,
        leaseOwner: null,
        leaseExpiresAt: null,
        nextAttemptAt: Timestamp.fromMillis(minimumAuthTime * 1000),
        createdAt: now,
        updatedAt: now,
        completedAt: null,
        failureCode: null,
        revokeBefore: minimumAuthTime,
      };

      tx.update(this.userRef(account.id), {
        status: UserStatus.DEACTIVATED,
        deactivatedAt: now,
        updatedAt: now,
        version: account.version + 1,
        sessionRevocationJobId: jobRef.id,
        sessionValidAfter: Math.max(account.sessionValidAfter ?? 0, minimumAuthTime),
      });

      tx.create(jobRef, job);

      tx.create(auditRef, {
        userId: account.id,
        action: 'ACCOUNT_DEACTIVATED',
        revocationJobId: jobRef.id,
        createdAt: now,
      });
    });
  }

  async reactivate(identity: AccountIdentity): Promise<void> {
    const auditRef = this.auditRef();

    await this.db.runTransaction(async (tx) => {
      const account = await this.resolveIdentity(tx, identity);

      if (account.status === UserStatus.DELETION_PENDING || account.status === UserStatus.DELETED) {
        throw new AccountError(
          HttpStatus.FORBIDDEN,
          AccountErrorCode.ACCOUNT_DELETION_NOT_ALLOWED,
          'This account cannot be reactivated.',
        );
      }

      this.policy.assertAllowed(account, AccountLifecycleAction.REACTIVATE);

      const job = await this.getRevocationJob(tx, account);

      if (!job || job.status === AccountSessionRevocationStatus.FAILED) {
        throw sessionRevocationFailed();
      }

      if (job.status !== AccountSessionRevocationStatus.COMPLETED) {
        throw sessionRevocationPending();
      }

      if (!job.completedAt || job.firebaseUid !== identity.uid) {
        throw accountIdentityConflict();
      }

      const minimumAuthTime = Math.max(
        account.sessionValidAfter ?? 0,
        Math.floor(job.completedAt.toMillis() / 1000) + 1,
      );

      if (identity.authenticatedAt < minimumAuthTime) {
        throw freshAuthenticationRequired();
      }

      const now = Timestamp.now();

      tx.update(this.userRef(account.id), {
        status: UserStatus.ACTIVE,
        deactivatedAt: null,
        reactivatedAt: now,
        updatedAt: now,
        version: account.version + 1,
        sessionValidAfter: minimumAuthTime,
      });

      tx.create(auditRef, {
        userId: account.id,
        action: 'ACCOUNT_REACTIVATED',
        createdAt: now,
      });
    });
  }

  async requestDeletion(identity: AccountIdentity): Promise<void> {
    const auditRef = this.db.collection('accountAuditEvents').doc();

    await this.db.runTransaction(async (tx) => {
      const account = await this.resolveIdentity(tx, identity);

      const jobRef = this.db.collection('accountDeletionJobs').doc(account.id);

      const existingJob = await tx.get(jobRef);

      if (account.status === UserStatus.DELETED && existingJob.exists) {
        return;
      }

      this.policy.assertAllowed(account, AccountLifecycleAction.DELETE);

      const now = Timestamp.now();
      const deletionId = randomUUID();
      const uidKey = firebaseUidKey(identity.uid);

      const job: AccountDeletionJob = {
        deletionId,
        userId: account.id,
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

      tx.update(this.userRef(account.id), {
        status: UserStatus.DELETED,
        deletedAt: now,
        updatedAt: now,
        version: account.version + 1,
      });

      tx.create(jobRef, job);

      tx.create(auditRef, {
        userId: account.id,
        action: 'ACCOUNT_DELETION_REQUESTED',
        createdAt: now,
      });
    });
  }
}
