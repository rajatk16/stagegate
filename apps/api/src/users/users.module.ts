import { Module } from "@nestjs/common";

import { FirebaseModule } from "../firebase/modules/firebase.module";

import { UsersService } from "./application/users.service";
import { FirestoreUserRepository } from "./infrastructure/firestore/firestoreUser.repository";
import { USER_REPOSITORY } from "./users.tokens";

@Module({
  imports: [
    FirebaseModule
  ],
  providers: [
    {
      provide: USER_REPOSITORY,
      useClass: FirestoreUserRepository
    },
    UsersService
  ],
  exports: [
    UsersService
  ]
})
export class UsersModule {}
