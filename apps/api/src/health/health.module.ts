import { Module } from '@nestjs/common';

import { FirebaseModule } from '../firebase';

import { HealthController } from './controllers';
import { HealthService } from './services';

@Module({
  imports: [FirebaseModule],
  controllers: [HealthController],
  providers: [HealthService],
  exports: [HealthService],
})
export class HealthModule {}
