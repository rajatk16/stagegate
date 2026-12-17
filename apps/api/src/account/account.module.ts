import { Module } from '@nestjs/common';

import { FirebaseModule } from '../firebase';

import { AccountController, AccountRecoveryController } from './controllers';
import { SessionRevocationWorker } from './jobs';
import { AccountLifecyclePolicy } from './policies';
import { AccountRepository, SessionRevocationRepository } from './repositories';
import {
  AccountDeletionService,
  AccountLifecycleService,
  SessionRevocationService,
} from './services';

@Module({
  imports: [FirebaseModule],
  controllers: [AccountController, AccountRecoveryController],
  providers: [
    AccountLifecyclePolicy,
    AccountRepository,
    SessionRevocationRepository,
    AccountLifecycleService,
    SessionRevocationService,
    SessionRevocationWorker,
    AccountDeletionService,
  ],
  exports: [AccountLifecycleService],
})
export class AccountModule {}
