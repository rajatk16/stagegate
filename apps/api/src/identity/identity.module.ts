import { Module } from '@nestjs/common';

import { AuthModule } from '../auth';
import { UsersModule } from '../users';

import { IdentityController } from './controllers';
import { IdentityActivationService } from './services';

@Module({
  imports: [AuthModule, UsersModule],
  controllers: [IdentityController],
  providers: [IdentityActivationService],
  exports: [IdentityActivationService],
})
export class IdentityModule {}
