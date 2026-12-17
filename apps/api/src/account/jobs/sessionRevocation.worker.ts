import { Injectable, Logger, OnApplicationShutdown } from '@nestjs/common';
import { Interval } from '@nestjs/schedule';

import { SESSION_REVOCATION_CONFIG } from '../constants';
import { SessionRevocationRepository } from '../repositories';
import { SessionRevocationService } from '../services';

@Injectable()
export class SessionRevocationWorker implements OnApplicationShutdown {
  private readonly logger = new Logger(SessionRevocationWorker.name);

  private stopping = false;

  private currentRun: Promise<void> | null = null;

  constructor(
    private readonly repository: SessionRevocationRepository,
    private readonly service: SessionRevocationService,
  ) {}

  @Interval(SESSION_REVOCATION_CONFIG.POLL_INTERVAL_MS)
  async poll(): Promise<void> {
    if (this.stopping || this.currentRun) {
      return;
    }

    const run = this.processBatch();

    this.currentRun = run;

    try {
      await run;
    } finally {
      this.currentRun = null;
    }
  }

  private processBatch = async (): Promise<void> => {
    try {
      const candidates = await this.repository.findCandidates();

      for (const jobId of candidates) {
        if (this.stopping) {
          break;
        }

        try {
          await this.service.process(jobId);
        } catch {
          this.logger.error({
            event: 'account_session_revocation_processing_error',
            jobId,
          });
        }
      }
    } catch {
      this.logger.error({
        event: 'account_session_revocation_polling_error',
      });
    }
  };

  onApplicationShutdown = async (): Promise<void> => {
    this.stopping = true;

    if (this.currentRun) {
      await this.currentRun;
    }
  };
}
