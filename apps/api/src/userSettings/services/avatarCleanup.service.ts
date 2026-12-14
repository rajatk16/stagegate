import { Injectable, Logger, OnApplicationBootstrap, OnApplicationShutdown } from '@nestjs/common';

import { UserSettingsRepository } from '../repositories';

import { AvatarStorageService } from './avatarStorage.service';

@Injectable()
export class AvatarCleanupService implements OnApplicationBootstrap, OnApplicationShutdown {
  private readonly logger = new Logger(AvatarCleanupService.name);

  private timer: ReturnType<typeof setInterval> | undefined;

  private pending: Promise<void> | undefined;

  constructor(
    private readonly repository: UserSettingsRepository,
    private readonly storage: AvatarStorageService,
  ) {}

  onApplicationBootstrap(): void {
    void this.processPendingJobs();
    this.timer = setInterval(() => void this.processPendingJobs(), 30_000);
    this.timer.unref();
  }

  async onApplicationShutdown(): Promise<void> {
    clearInterval(this.timer);
    await this.pending;
  }

  processPendingJobs(): Promise<void> {
    this.pending ??= this.drain()
      .catch(() => {
        this.logger.warn('Avatar cleanup queue is unavailable; retrying on the next sweep.');
      })
      .finally(() => {
        this.pending = undefined;
      });

    return this.pending;
  }

  private async drain(): Promise<void> {
    const jobs = await this.repository.getAvatarCleanupJobs();

    for (const job of jobs) {
      try {
        // Object paths are immutable and unique to each upload. Concurrent consumers
        // can safely repeat deletion, including after a crash before acknowledging.
        await this.storage.remove(job.userId, job.objectPath);
        await this.repository.completeAvatarCleanupJob(job.id);
      } catch {
        this.logger.warn('Avatar object cleanup failed; retaining the job for retry.');
      }
    }
  }
}
