import { randomUUID } from 'node:crypto';

import { Injectable } from '@nestjs/common';
import { Timestamp } from 'firebase-admin/firestore';

import { AccountSessionRevocationStatus, UserStatus } from '@stagegate/contracts';

import { FirebaseService } from '../../firebase';
import { ACCOUNT_COLLECTION, SESSION_REVOCATION_CONFIG } from '../constants';
import {
  AccountDocument,
  AccountSessionRevocationJob,
  ClaimedSessionRevocationJob,
} from '../types';

@Injectable()
export class SessionRevocationRepository {
  constructor(private readonly firebaseService: FirebaseService) {}

  private get db() {
    return this.firebaseService.firestore;
  }

  private get jobs() {
    return this.db.collection(ACCOUNT_COLLECTION.SESSION_REVOCATION_JOBS);
  }

  findCandidates = async (): Promise<string[]> => {
    const snapshot = await this.jobs
      .where('status', 'in', [
        AccountSessionRevocationStatus.PENDING,
        AccountSessionRevocationStatus.RETRY,
        AccountSessionRevocationStatus.PROCESSING,
      ])
      .where('nextAttemptAt', '<=', Timestamp.now())
      .orderBy('nextAttemptAt')
      .limit(SESSION_REVOCATION_CONFIG.BATCH_SIZE)
      .get();

    return snapshot.docs.map((doc) => doc.id);
  };

  claim = async (jobId: string): Promise<ClaimedSessionRevocationJob | null> => {
    const owner = randomUUID();
    const ref = this.jobs.doc(jobId);

    return this.db.runTransaction(async (tx) => {
      const snapshot = await tx.get(ref);

      if (!snapshot.exists) {
        return null;
      }

      const job = snapshot.data() as AccountSessionRevocationJob;

      const now = Date.now();

      const claimable = [
        AccountSessionRevocationStatus.PENDING,
        AccountSessionRevocationStatus.RETRY,
        AccountSessionRevocationStatus.PROCESSING,
      ].includes(job.status);

      if (!claimable) {
        return null;
      }

      if (job.nextAttemptAt.toMillis() > now) {
        return null;
      }

      if (job.leaseExpiresAt && job.leaseExpiresAt.toMillis() > now) {
        return null;
      }

      const userRef = this.db.collection(ACCOUNT_COLLECTION.USERS).doc(job.userId);

      const userSnapshot = await tx.get(userRef);

      const account = userSnapshot.data() as AccountDocument | undefined;

      if (
        !account ||
        account.status !== UserStatus.DEACTIVATED ||
        account.sessionRevocationJobId !== jobId
      ) {
        tx.update(ref, {
          status: AccountSessionRevocationStatus.FAILED,
          failureCode: 'ACCOUNT_STATE_MISMATCH',
          leaseOwner: null,
          leaseExpiresAt: null,
          updatedAt: Timestamp.now(),
        });

        return null;
      }

      if (job.attempts >= SESSION_REVOCATION_CONFIG.MAX_ATTEMPTS) {
        tx.update(ref, {
          status: AccountSessionRevocationStatus.FAILED,
          failureCode: 'MAX_ATTEMPTS_EXCEEDED',
          leaseOwner: null,
          leaseExpiresAt: null,
          updatedAt: Timestamp.now(),
        });

        return null;
      }

      const leaseExpiresAt = Timestamp.fromMillis(
        now + SESSION_REVOCATION_CONFIG.LEASE_DURATION_MS,
      );

      const claimed: AccountSessionRevocationJob = {
        ...job,
        // Older pending jobs also acquire one stable cutoff before calling Firebase.
        revokeBefore: job.revokeBefore ?? Math.floor(job.createdAt.toMillis() / 1000) + 1,
        status: AccountSessionRevocationStatus.PROCESSING,
        attempts: job.attempts + 1,
        leaseOwner: owner,
        leaseExpiresAt,
        nextAttemptAt: leaseExpiresAt,
        updatedAt: Timestamp.now(),
        failureCode: null,
      };

      tx.update(ref, claimed);

      return {
        id: jobId,
        owner,
        job: claimed,
      };
    });
  };

  complete = (claim: ClaimedSessionRevocationJob): Promise<boolean> => {
    const ref = this.jobs.doc(claim.id);

    const auditRef = this.db.collection(ACCOUNT_COLLECTION.AUDIT_EVENTS).doc();

    return this.db.runTransaction(async (tx) => {
      const snapshot = await tx.get(ref);

      const job = snapshot.data() as AccountSessionRevocationJob | undefined;

      if (!this.isOwned(job, claim.owner)) {
        return false;
      }

      const userRef = this.db.collection(ACCOUNT_COLLECTION.USERS).doc(claim.job.userId);

      const userSnapshot = await tx.get(userRef);

      const account = userSnapshot.data() as AccountDocument | undefined;

      if (
        !account ||
        account.status !== UserStatus.DEACTIVATED ||
        account.sessionRevocationJobId !== claim.id
      ) {
        return false;
      }

      const now = Timestamp.now();

      const minimumAuthTime = Math.floor(now.toMillis() / 1000) + 1;

      tx.update(ref, {
        status: AccountSessionRevocationStatus.COMPLETED,
        leaseOwner: null,
        leaseExpiresAt: null,
        completedAt: now,
        updatedAt: now,
        failureCode: null,
      });

      tx.update(userRef, {
        sessionValidAfter: Math.max(account.sessionValidAfter ?? 0, minimumAuthTime),
        updatedAt: now,
        version: account.version + 1,
      });

      tx.create(auditRef, {
        userId: account.id,
        action: 'ACCOUNT_SESSIONS_REVOKED',
        revocationJobId: claim.id,
        createdAt: now,
      });

      return true;
    });
  };

  fail = async (
    claim: ClaimedSessionRevocationJob,
    failureCode: string,
    retryable: boolean,
  ): Promise<boolean> => {
    const ref = this.jobs.doc(claim.id);

    return this.db.runTransaction(async (tx) => {
      const snapshot = await tx.get(ref);

      const job = snapshot.data() as AccountSessionRevocationJob | undefined;

      if (!this.isOwned(job, claim.owner)) {
        return false;
      }

      const exhausted = claim.job.attempts >= SESSION_REVOCATION_CONFIG.MAX_ATTEMPTS;

      const terminal = !retryable || exhausted;

      const delay = Math.min(
        SESSION_REVOCATION_CONFIG.INITIAL_RETRY_DELAY_MS *
          2 ** Math.min(claim.job.attempts - 1, 10),
        SESSION_REVOCATION_CONFIG.MAX_RETRY_DELAY_MS,
      );

      const jitter = Math.floor(Math.random() * delay * 0.2);

      const now = Timestamp.now();

      tx.update(ref, {
        status: terminal
          ? AccountSessionRevocationStatus.FAILED
          : AccountSessionRevocationStatus.RETRY,
        leaseOwner: null,
        leaseExpiresAt: null,
        nextAttemptAt: Timestamp.fromMillis(now.toMillis() + delay + jitter),
        updatedAt: now,
        failureCode,
      });

      return true;
    });
  };

  private isOwned = (job: AccountSessionRevocationJob | undefined, owner: string): boolean =>
    Boolean(
      job &&
      job.status === AccountSessionRevocationStatus.PROCESSING &&
      job.leaseOwner === owner &&
      job.leaseExpiresAt &&
      job.leaseExpiresAt.toMillis() > Date.now(),
    );
}
