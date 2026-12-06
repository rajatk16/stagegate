import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';

import { FirebaseModule } from '../firebase';
import { UsersModule } from '../users';

import { FirebaseAuthenticationAdapter } from './adapters';
import { AUTHENTICATION_PROVIDER, SESSION_REVOCATION_PROVIDER } from './constants';
import { SessionController } from './controllers';
import { AuthenticationGuard } from './guards';
import { FirebaseSessionProvider } from './providers';
import { AuthenticatedUserService, SessionService, AuthenticationService } from './services';

@Module({
  imports: [FirebaseModule, UsersModule],
  controllers: [SessionController],
  providers: [
    AuthenticationService,
    {
      provide: AUTHENTICATION_PROVIDER,
      useClass: FirebaseAuthenticationAdapter,
    },
    AuthenticatedUserService,
    SessionService,
    {
      provide: SESSION_REVOCATION_PROVIDER,
      useClass: FirebaseSessionProvider,
    },
    AuthenticationGuard,
    {
      provide: APP_GUARD,
      useExisting: AuthenticationGuard,
    },
  ],
  exports: [AuthenticationService, AuthenticatedUserService, SessionService],
})
export class AuthModule {}
