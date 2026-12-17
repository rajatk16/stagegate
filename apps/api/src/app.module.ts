import { Module } from '@nestjs/common';
import { APP_FILTER, APP_INTERCEPTOR } from '@nestjs/core';
import { ScheduleModule } from '@nestjs/schedule';

import { AccountModule } from './account';
import { AuthModule } from './auth';
import { RequestContextModule, GlobalExceptionFilter, ResponseInterceptor } from './common';
import { AppConfigModule, AppConfigService } from './config';
import { FirebaseModule } from './firebase';
import { HealthModule } from './health';
import { IdentityModule } from './identity';
import { UsersModule } from './users';
import { UserSettingsModule } from './userSettings';

@Module({
  imports: [
    AppConfigModule,
    RequestContextModule,
    HealthModule,
    FirebaseModule,
    UsersModule,
    AuthModule,
    IdentityModule,
    UserSettingsModule,
    ScheduleModule.forRoot(),
    AccountModule,
  ],
  providers: [
    AppConfigService,
    {
      provide: APP_FILTER,
      useClass: GlobalExceptionFilter,
    },
    {
      provide: APP_INTERCEPTOR,
      useClass: ResponseInterceptor,
    },
  ],
})
export class AppModule {}
