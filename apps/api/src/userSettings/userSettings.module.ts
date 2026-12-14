import { Module } from '@nestjs/common';

import { FirebaseModule } from '../firebase';

import { UserSettingsController } from './controllers';
import { UserSettingsRepository } from './repositories';
import {
  AvatarCleanupService,
  AvatarImageService,
  AvatarStorageService,
  UserSettingsService,
} from './services';

@Module({
  imports: [FirebaseModule],
  controllers: [UserSettingsController],
  providers: [
    UserSettingsRepository,
    UserSettingsService,
    AvatarImageService,
    AvatarStorageService,
    AvatarCleanupService,
  ],
  exports: [UserSettingsService],
})
export class UserSettingsModule {}
