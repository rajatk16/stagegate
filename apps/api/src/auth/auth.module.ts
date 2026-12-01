import { Module } from "@nestjs/common";

import { FirebaseModule } from "../firebase/modules/firebase.module";

import { AuthenticationService } from "./application/authentication.service";
import { AUTHENTICATION_PROVIDER } from "./auth.tokens";
import { FirebaseAuthenticationAdapter } from "./infrastructure/firebase/firebaseAuthentication.adapter";

@Module({
  imports: [
    FirebaseModule,
  ],
  providers: [
    {
      provide: AUTHENTICATION_PROVIDER,
      useClass: FirebaseAuthenticationAdapter,
    },
    AuthenticationService
  ],
  exports: [
    AuthenticationService
  ]
})
export class AuthModule {}
