import type { AccountSessionRevocationJob } from './accountSessionRevocationJob.type';

export interface ClaimedSessionRevocationJob {
  id: string;
  owner: string;
  job: AccountSessionRevocationJob;
}
