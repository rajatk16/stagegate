import { Module } from '@nestjs/common';

import { FirebaseModule } from '../firebase/firebase.module';

import { USER_REPOSITORY } from './constants';
import { FirestoreUserRepository } from './repositories/firestoreUser.repository';
import { UsersService } from './services/users.service';

@Module({
  imports: [FirebaseModule],
  providers: [
    {
      provide: USER_REPOSITORY,
      useClass: FirestoreUserRepository,
    },
    UsersService,
  ],
  exports: [UsersService],
})
export class UsersModule {}
