import { HttpStatus, Injectable } from '@nestjs/common';

import { AccountErrorCode, AccountLifecycleAction, UserStatus } from '@stagegate/contracts';

import { AccountError } from '../errors';
import { AccountDocument } from '../types';

@Injectable()
export class AccountLifecyclePolicy {
  assertAllowed(account: AccountDocument, action: AccountLifecycleAction): void {
    if (account.status === UserStatus.DELETED) {
      throw new AccountError(
        HttpStatus.FORBIDDEN,
        AccountErrorCode.ACCOUNT_DELETED,
        'This account has been deleted.',
      );
    }

    if (account.status === UserStatus.SUSPENDED) {
      throw new AccountError(
        HttpStatus.FORBIDDEN,
        AccountErrorCode.ACCOUNT_SUSPENDED,
        'This account is suspended.',
      );
    }

    if (action === AccountLifecycleAction.DEACTIVATE && account.status !== UserStatus.ACTIVE) {
      throw new AccountError(
        HttpStatus.CONFLICT,
        AccountErrorCode.ACCOUNT_ALREADY_DEACTIVATED,
        'This account is already deactivated.',
      );
    }

    if (action === AccountLifecycleAction.REACTIVATE && account.status !== UserStatus.DEACTIVATED) {
      throw new AccountError(
        HttpStatus.CONFLICT,
        AccountErrorCode.ACCOUNT_NOT_DEACTIVATED,
        'This account is not deactivated.',
      );
    }
  }
}
