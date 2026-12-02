import { Module } from '@nestjs/common';

import { AuthModule } from '../auth';
import { UsersModule } from '../users';

import { IdentityActivationService } from './application/identityActivation.service';
import { IdentityController } from './presentation/http/identity.controller';

@Module({
  imports: [AuthModule, UsersModule],
  controllers: [IdentityController],
  providers: [IdentityActivationService],
  exports: [IdentityActivationService],
})
export class IdentityModule {}
