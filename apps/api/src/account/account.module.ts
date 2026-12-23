import { Module } from '@nestjs/common';

import { FirebaseModule } from '../firebase';

import {
  AccountController,
  AccountEmailController,
  AccountEmailRecoveryController,
  AccountRecoveryController,
} from './controllers';
import { SessionRevocationWorker } from './jobs';
import { AccountLifecyclePolicy } from './policies';
import {
  AccountEmailRepository,
  AccountRepository,
  SessionRevocationRepository,
} from './repositories';
import { AccountEmailService, AccountLifecycleService, SessionRevocationService } from './services';

@Module({
  imports: [FirebaseModule],
  controllers: [
    AccountController,
    AccountRecoveryController,
    AccountEmailController,
    AccountEmailRecoveryController,
  ],
  providers: [
    AccountLifecyclePolicy,
    AccountRepository,
    SessionRevocationRepository,
    AccountEmailRepository,
    AccountLifecycleService,
    SessionRevocationService,
    AccountEmailService,
    SessionRevocationWorker,
  ],
  exports: [AccountLifecycleService, AccountEmailService],
})
export class AccountModule {}
