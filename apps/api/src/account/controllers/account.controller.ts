import { Body, Controller, Get, Header, HttpCode, HttpStatus, Post } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';

import {
  CurrentIdentity,
  CurrentUser,
  RequireRecentAuthentication,
  type VerifiedFirebaseIdentity,
} from '../../auth';
import { DeactivateAccountDto } from '../dtos';
import { AccountLifecycleService } from '../services';

import type { AuthenticatedUser } from '@stagegate/contracts';

@ApiTags('Account')
@ApiBearerAuth()
@Controller('users/me/account')
export class AccountController {
  constructor(private readonly service: AccountLifecycleService) {}

  @Get()
  @Header('Cache-Control', 'private, no-store')
  getAccount(@CurrentUser() user: AuthenticatedUser) {
    return this.service.getAccount(user.userId);
  }

  @Post('deactivate')
  @HttpCode(HttpStatus.OK)
  @Header('Cache-Control', 'private, no-store')
  @RequireRecentAuthentication()
  deactivate(
    @CurrentIdentity()
    identity: VerifiedFirebaseIdentity,

    @Body()
    body: DeactivateAccountDto,
  ) {
    return this.service.deactivate(identity, body.expectedVersion);
  }
}
