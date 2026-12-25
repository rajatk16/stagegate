import { Injectable } from '@nestjs/common';

import { AccountDeletionStatusResponse } from '@stagegate/contracts';

import { AccountDeletionRepository } from '../repositories';
import { AccountIdentity } from '../types';

@Injectable()
export class AccountDeletionService {
  constructor(private readonly repository: AccountDeletionRepository) {}

  request = async (identity: AccountIdentity) => this.repository.request(identity);

  getStatus = async (identity: AccountIdentity): Promise<AccountDeletionStatusResponse> => ({
    deletion: await this.repository.getStatus(identity.uid),
  });
}
