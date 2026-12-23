import { Injectable } from '@nestjs/common';

import {
  EmailChangeStatusResponse,
  ReconcileEmailChangeResponse,
  RequestEmailChangeResponse,
} from '@stagegate/contracts';

import { Email } from '../../users';
import { AccountEmailRepository } from '../repositories';
import { AccountIdentity } from '../types';

@Injectable()
export class AccountEmailService {
  constructor(private readonly repository: AccountEmailRepository) {}

  getStatus = async (identity: AccountIdentity): Promise<EmailChangeStatusResponse> => ({
    change: await this.repository.getStatus(identity),
  });

  request = async (
    identity: AccountIdentity,
    email: string,
  ): Promise<RequestEmailChangeResponse> => {
    const normalizedEmail = Email.from(email).toString();

    return {
      change: await this.repository.request(identity, normalizedEmail),
    };
  };

  reconcile = (identity: AccountIdentity): Promise<ReconcileEmailChangeResponse> =>
    this.repository.reconcile(identity);
}
