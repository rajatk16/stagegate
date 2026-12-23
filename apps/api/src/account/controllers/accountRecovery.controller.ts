import { Controller, Get, Header, HttpCode, HttpStatus, Post } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';

import {
  CurrentIdentity,
  IdentityOnly,
  RequireRecentAuthentication,
  type VerifiedFirebaseIdentity,
} from '../../auth';
import { AccountLifecycleService } from '../services';

@ApiTags('Account Recovery')
@ApiBearerAuth()
@Controller('auth/account')
@IdentityOnly()
export class AccountRecoveryController {
  constructor(private readonly service: AccountLifecycleService) {}

  @Get('status')
  @Header('Cache-Control', 'private, no-store')
  getStatus(
    @CurrentIdentity()
    identity: VerifiedFirebaseIdentity,
  ) {
    return this.service.getStatus(identity);
  }

  @Post('reactivate')
  @HttpCode(HttpStatus.OK)
  @Header('Cache-Control', 'private, no-store')
  @RequireRecentAuthentication()
  reactivate(
    @CurrentIdentity()
    identity: VerifiedFirebaseIdentity,
  ) {
    return this.service.reactivate(identity);
  }
}
