import { Module } from '@nestjs/common';

import { FirebaseModule } from '../firebase';

import {
  AccountController,
  AccountDeletionController,
  AccountEmailController,
  AccountEmailRecoveryController,
  AccountRecoveryController,
} from './controllers';
import { AccountDeletionWorker, SessionRevocationWorker } from './jobs';
import { AccountLifecyclePolicy } from './policies';
import {
  AccountDeletionRepository,
  AccountEmailRepository,
  AccountRepository,
  SessionRevocationRepository,
} from './repositories';
import {
  AccountDeletionCleanupService,
  AccountDeletionService,
  AccountEmailService,
  AccountLifecycleService,
  EmailRecoveryService,
  SessionRevocationService,
} from './services';

@Module({
  imports: [FirebaseModule],
  controllers: [
    AccountController,
    AccountRecoveryController,
    AccountEmailController,
    AccountEmailRecoveryController,
    AccountDeletionController,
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
    AccountDeletionRepository,
    AccountDeletionService,
    AccountDeletionCleanupService,
    AccountDeletionWorker,
    EmailRecoveryService,
  ],
  exports: [AccountLifecycleService, AccountEmailService],
})
export class AccountModule {}
