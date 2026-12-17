import { Injectable } from '@nestjs/common';

import {
  AccountDeletionResponse,
  AccountDetails,
  AccountLifecycleResponse,
  AccountLifecycleStatus,
  AccountSessionRevocationStatus,
  DeactivateAccountResponse,
  UserStatus,
} from '@stagegate/contracts';

import { accountOperationUnavailable } from '../errors';
import { AccountRepository } from '../repositories';
import { AccountIdentity } from '../types';

@Injectable()
export class AccountLifecycleService {
  constructor(private readonly repository: AccountRepository) {}

  getAccount(userId: string): Promise<AccountDetails> {
    return this.repository.getAccount(userId);
  }

  getStatus(identity: AccountIdentity): Promise<AccountLifecycleStatus> {
    return this.repository.getLifecycleStatus(identity);
  }

  async deactivate(
    identity: AccountIdentity,
    expectedVersion: number,
  ): Promise<DeactivateAccountResponse> {
    await this.repository.deactivate(identity, expectedVersion);

    return {
      status: UserStatus.DEACTIVATED,
      sessionRevocationStatus: AccountSessionRevocationStatus.PENDING,
    };
  }

  async reactivate(identity: AccountIdentity): Promise<AccountLifecycleResponse> {
    await this.repository.reactivate(identity);

    return {
      status: UserStatus.ACTIVE,
    };
  }

  requestDeletion(_identity: AccountIdentity): Promise<AccountDeletionResponse> {
    throw accountOperationUnavailable();
  }
}
