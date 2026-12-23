import { Controller, Get, Header, HttpCode, HttpStatus, Post } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';

import { CurrentIdentity, IdentityOnly, type VerifiedFirebaseIdentity } from '../../auth';
import { AccountEmailService } from '../services';

@ApiTags('Account Email Recovery')
@ApiBearerAuth()
@IdentityOnly()
@Controller('auth/account/email-change')
export class AccountEmailRecoveryController {
  constructor(private readonly service: AccountEmailService) {}

  @Get('status')
  @Header('Cache-Control', 'private, no-store')
  getStatus(
    @CurrentIdentity()
    identity: VerifiedFirebaseIdentity,
  ) {
    return this.service.getStatus(identity);
  }

  @Post('reconcile')
  @Header('Cache-Control', 'private, no-store')
  @HttpCode(HttpStatus.OK)
  reconcile(
    @CurrentIdentity()
    identity: VerifiedFirebaseIdentity,
  ) {
    return this.service.reconcile(identity);
  }
}
