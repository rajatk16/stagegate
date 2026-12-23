import { Body, Controller, Get, Header, HttpCode, HttpStatus, Post } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';

import {
  CurrentIdentity,
  IdentityOnly,
  RequireRecentAuthentication,
  type VerifiedFirebaseIdentity,
} from '../../auth';
import { RequestEmailChangeDto } from '../dtos';
import { AccountEmailService } from '../services';

@ApiTags('Account Email')
@ApiBearerAuth()
@IdentityOnly()
@Controller('users/me/account/email-change')
export class AccountEmailController {
  constructor(private readonly service: AccountEmailService) {}

  @Get()
  @Header('Cache-Control', 'private, no-store')
  getStatus(@CurrentIdentity() identity: VerifiedFirebaseIdentity) {
    return this.service.getStatus(identity);
  }

  @Post()
  @HttpCode(HttpStatus.OK)
  @RequireRecentAuthentication()
  @Header('Cache-Control', 'private, no-store')
  request(
    @CurrentIdentity() identity: VerifiedFirebaseIdentity,
    @Body() body: RequestEmailChangeDto,
  ) {
    return this.service.request(identity, body.email);
  }
}
