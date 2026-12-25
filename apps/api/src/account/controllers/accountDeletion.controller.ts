import { Controller, Get, Header, HttpCode, HttpStatus, Post } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';

import {
  CurrentIdentity,
  IdentityOnly,
  RequireRecentAuthentication,
  type VerifiedFirebaseIdentity,
} from '../../auth';
import { AccountDeletionService } from '../services';

@ApiTags('Account Deletion')
@ApiBearerAuth()
@IdentityOnly()
@Controller('auth/account/deletion')
export class AccountDeletionController {
  constructor(private readonly service: AccountDeletionService) {}

  @Post()
  @HttpCode(HttpStatus.ACCEPTED)
  @RequireRecentAuthentication()
  @Header('Cache-Control', 'private, no-store')
  request(@CurrentIdentity() identity: VerifiedFirebaseIdentity) {
    return this.service.request(identity);
  }

  @Get()
  @Header('Cache-Control', 'private, no-store')
  getStatus(@CurrentIdentity() identity: VerifiedFirebaseIdentity) {
    return this.service.getStatus(identity);
  }
}
