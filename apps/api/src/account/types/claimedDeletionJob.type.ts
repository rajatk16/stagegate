import type { AccountDeletionJob } from './accountDeletionJob.type';
import type { DeletionLease } from './deletionLease.type';

export interface ClaimedDeletionJob extends AccountDeletionJob {
  firebaseUid: string;
  lease: DeletionLease;
}
