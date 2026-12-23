import { randomUUID } from 'node:crypto';

import { Injectable, Logger } from '@nestjs/common';
import { Interval } from '@nestjs/schedule';
import { DocumentReference, Timestamp, Transaction } from 'firebase-admin/firestore';

import { AccountDeletionJobStatus } from '@stagegate/contracts';

import { FirebaseService } from '../../firebase';
import { AccountDeletionService } from '../services';
import { type AccountDeletionJob } from '../types';

const LEASE_MS = 5 * 60_000;
const MAX_ATTEMPTS = 12;

@Injectable()
export class AccountDeletionWorker {
  private readonly logger = new Logger(AccountDeletionWorker.name);

  private running = false;

  constructor(
    private readonly firebase: FirebaseService,
    private readonly deletion: AccountDeletionService,
  ) {}

  private get db() {
    return this.firebase.firestore;
  }

  @Interval(15_000)
  async poll(): Promise<void> {
    if (this.running) {
      return;
    }

    this.running = true;

    try {
      const now = Timestamp.now();

      const candidates = await this.db
        .collection('accountDeletionJobs')
        .where('status', 'in', [
          AccountDeletionJobStatus.PENDING,
          AccountDeletionJobStatus.RETRY,
          AccountDeletionJobStatus.PROCESSING,
        ])
        .where('nextAttemptAt', '<=', now)
        .orderBy('nextAttemptAt')
        .limit(10)
        .get();

      for (const candidate of candidates.docs) {
        await this.process(candidate.ref);
      }
    } catch {
      this.logger.error('Account deletion polling failed.');
    } finally {
      this.running = false;
    }
  }

  private async claim(ref: DocumentReference, owner: string): Promise<AccountDeletionJob | null> {
    return this.db.runTransaction(async (tx: Transaction) => {
      const snapshot = await tx.get(ref);

      if (!snapshot.exists) {
        return null;
      }

      const job = snapshot.data() as AccountDeletionJob;

      const now = Date.now();

      if (
        job.status === AccountDeletionJobStatus.COMPLETED ||
        job.status === AccountDeletionJobStatus.FAILED ||
        job.nextAttemptAt.toMillis() > now
      ) {
        return null;
      }

      if (job.leaseExpiresAt && job.leaseExpiresAt.toMillis() > now) {
        return null;
      }

      const leaseExpiresAt = Timestamp.fromMillis(now + LEASE_MS);

      const next: AccountDeletionJob = {
        ...job,
        status: AccountDeletionJobStatus.PROCESSING,
        attempts: job.attempts + 1,
        leaseOwner: owner,
        leaseExpiresAt,
        nextAttemptAt: leaseExpiresAt,
        updatedAt: Timestamp.now(),
      };

      tx.update(ref, next);

      return next;
    });
  }

  private async process(ref: DocumentReference): Promise<void> {
    const owner = randomUUID();

    const job = await this.claim(ref, owner);

    if (!job) {
      return;
    }

    try {
      await this.deletion.cleanup(job);

      await this.recordCleanupSuccess(ref, owner);
    } catch {
      await this.recordFailure(ref, owner, job.attempts);

      this.logger.warn('Account deletion requires another attempt.');
    }
  }

  private async recordCleanupSuccess(ref: DocumentReference, owner: string): Promise<void> {
    await this.db.runTransaction(async (tx: Transaction) => {
      const snapshot = await tx.get(ref);
      const job = snapshot.data() as AccountDeletionJob;

      if (job.leaseOwner !== owner) {
        return;
      }

      tx.update(ref, {
        status: AccountDeletionJobStatus.FAILED,
        failureReason: 'FINALIZATION_REQUIRED',
        leaseOwner: null,
        leaseExpiresAt: null,
        updatedAt: Timestamp.now(),
      });
    });
  }

  private async recordFailure(
    ref: DocumentReference,
    owner: string,
    attempts: number,
  ): Promise<void> {
    const delay = Math.min(30_000 * 2 ** Math.min(attempts - 1, 10), 60 * 60_000);

    await this.db.runTransaction(async (tx: Transaction) => {
      const snapshot = await tx.get(ref);
      const job = snapshot.data() as AccountDeletionJob;
      if (job.leaseOwner !== owner) {
        return;
      }

      tx.update(ref, {
        status:
          attempts >= MAX_ATTEMPTS
            ? AccountDeletionJobStatus.FAILED
            : AccountDeletionJobStatus.RETRY,
        leaseOwner: null,
        leaseExpiresAt: null,
        nextAttemptAt: Timestamp.fromMillis(Date.now() + delay),
        updatedAt: Timestamp.now(),
      });
    });
  }
}
