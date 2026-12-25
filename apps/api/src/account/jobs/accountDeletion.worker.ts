import { randomUUID } from 'node:crypto';

import { Injectable, Logger, OnApplicationShutdown } from '@nestjs/common';
import { Interval } from '@nestjs/schedule';

import { AccountDeletionStage } from '@stagegate/contracts';

import { DELETION_CONFIG } from '../constants';
import { DeletionIntegrityError, DeletionLeaseLostError } from '../errors';
import { AccountDeletionRepository } from '../repositories';
import { AccountDeletionCleanupService } from '../services';
import { ClaimedDeletionJob } from '../types';

@Injectable()
export class AccountDeletionWorker implements OnApplicationShutdown {
  private readonly logger = new Logger(AccountDeletionWorker.name);

  private readonly workerId = randomUUID();

  private stopping = false;

  private currentrun: Promise<void> | null = null;

  constructor(
    private readonly repository: AccountDeletionRepository,
    private readonly cleanup: AccountDeletionCleanupService,
  ) {}

  @Interval('account-deletion-worker', DELETION_CONFIG.WORKER_INTERVAL_MS)
  async tick(): Promise<void> {
    if (this.stopping || this.currentrun) {
      return Promise.resolve();
    }

    const run = this.runBatch()
      .catch(() => {
        this.logger.error('Account deletion batch failed.');
      })
      .finally(() => {
        this.currentrun = null;
      });

    this.currentrun = run;

    return run;
  }

  private runBatch = async (): Promise<void> => {
    const userIds = await this.repository.findDueJobs();

    for (const userId of userIds) {
      if (this.stopping) {
        break;
      }

      const job = await this.repository.claim(userId, this.workerId);

      if (!job) {
        continue;
      }

      await this.process(job);
    }
  };

  private async process(job: ClaimedDeletionJob): Promise<void> {
    let leaseLost = false;

    let renewal: Promise<void> | null = null;

    const renew = async () => {
      if (leaseLost) {
        throw new DeletionLeaseLostError();
      }

      renewal ??= this.repository
        .renewLease(job)
        .catch((error: unknown) => {
          leaseLost = true;
          throw error;
        })
        .finally(() => {
          renewal = null;
        });

      await renewal;
    };

    const heartbeat = setInterval(
      () => {
        void renew().catch(() => {
          leaseLost = true;
        });
      },
      Math.floor(DELETION_CONFIG.LEASE_DURATION_MS / 3),
    );

    heartbeat.unref();

    try {
      await renew();

      switch (job.stage) {
        case AccountDeletionStage.DELETE_AUTH_IDENTITY:
          await this.cleanup.deleteAuthIdentity(job);
          await renew();
          await this.repository.advance(job, AccountDeletionStage.DELETE_STORAGE);
          break;
        case AccountDeletionStage.DELETE_STORAGE:
          await this.cleanup.deleteStorage(job, renew);
          await renew();
          await this.repository.advance(job, AccountDeletionStage.DELETE_PERSONAL_DATA);
          break;
        case AccountDeletionStage.DELETE_PERSONAL_DATA:
          await this.cleanup.deletePersonalData(job, renew);
          await renew();
          await this.repository.advance(job, AccountDeletionStage.FINALIZE);
          break;
        case AccountDeletionStage.FINALIZE:
          await this.cleanup.assertAuthIdentityDeleted(job);
          await renew();
          await this.repository.finalize(job);
          break;
        case AccountDeletionStage.COMPLETED:
        default:
          throw new DeletionIntegrityError('UNKNOWN_DELETION_STAGE');
      }
    } catch (error) {
      if (error instanceof DeletionLeaseLostError) {
        return;
      }

      const permanent = error instanceof DeletionIntegrityError;

      const code = permanent ? error.code : 'DELETION_OPERATION_FAILED';

      try {
        await this.repository.fail(job, code, permanent);
      } catch {
        // A replacement worker can resume after the current lease expires.
      }

      this.logger.warn({
        event: 'account_deletion_stage_failed',
        deletionId: job.deletionId,
        stage: job.stage,
        errorCode: code,
        attempts: job.attempts,
      });
    } finally {
      clearInterval(heartbeat);
    }
  }

  async onApplicationShutdown() {
    this.stopping = true;

    if (this.currentrun) {
      await this.currentrun;
    }
  }
}
