import { HttpStatus, Injectable } from '@nestjs/common';

import {
  AccountErrorCode,
  EmailChangeStatusResponse,
  ReconcileEmailChangeResponse,
  RequestEmailChangeResponse,
} from '@stagegate/contracts';

import { Email } from '../../users';
import { EmailRecoveryDecision } from '../enums';
import { AccountError } from '../errors';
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

  reconcile = async (identity: AccountIdentity): Promise<ReconcileEmailChangeResponse> => {
    const decision = await this.repository.classifyRecovery(identity);

    switch (decision) {
      case EmailRecoveryDecision.ALREADY_SYNCHRONIZED:
      case EmailRecoveryDecision.FORWARD_RECONCILIATION:
        return this.repository.reconcile(identity);
      case EmailRecoveryDecision.REVERSE_RECONCILIATION:
        return this.repository.reconcileRecoveredEmail(identity);
      case EmailRecoveryDecision.ACCOUNT_UNAVAILABLE:
        throw new AccountError(
          HttpStatus.INTERNAL_SERVER_ERROR,
          AccountErrorCode.ACCOUNT_OPERATION_UNAVAILABLE,
          'Account is not available.',
        );
      case EmailRecoveryDecision.ASSISTED_RECOVERY_REQUIRED:
        throw new AccountError(
          HttpStatus.INTERNAL_SERVER_ERROR,
          AccountErrorCode.EMAIL_RECOVERY_REQUIRED,
          'Assisted Recovery required.',
        );
      default:
        throw new AccountError(
          HttpStatus.CONFLICT,
          AccountErrorCode.EMAIL_RECOVERY_REQUIRED,
          'Your account requires assisted recovery.',
        );
    }
  };
}
