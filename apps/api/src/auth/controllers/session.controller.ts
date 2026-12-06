import { Controller, Get, HttpCode, HttpStatus, Post } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiConflictResponse,
  ApiForbiddenResponse,
  ApiInternalServerErrorResponse,
  ApiOkResponse,
  ApiOperation,
  ApiServiceUnavailableResponse,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';

import { CurrentIdentity, CurrentUser, RequireRecentAuthentication } from '../decorators';
import { AuthenticatedUserDto, RevokeSessionsResponseDto } from '../dtos';
import { toRequestAuthenticationHttpException } from '../mappers';
import { SessionService } from '../services';

import type { VerifiedFirebaseIdentity } from '../types';
import type { AuthenticatedUser, RevokeSessionsResponse } from '@stagegate/contracts';

@ApiTags('Authentication')
@ApiBearerAuth()
@ApiUnauthorizedResponse({
  description: 'Missing, invalid, expired or revoked credentials',
})
@ApiForbiddenResponse({
  description: 'Account is not active or authentication requirements are not satisfied',
})
@ApiConflictResponse({
  description: 'Identity ownership conflict',
})
@ApiInternalServerErrorResponse({
  description: 'Unable to complete the authentication operation',
})
@ApiServiceUnavailableResponse({
  description: 'Authentication dependency temporarily unavailable',
})
@Controller('auth')
export class SessionController {
  constructor(private readonly sessionService: SessionService) {}

  @Get('me')
  @ApiOperation({
    operationId: 'getAuthenticatedUser',
    summary: 'Get the current authenticated StageGate user',
  })
  @ApiOkResponse({
    type: AuthenticatedUserDto,
  })
  getMe(
    @CurrentUser()
    user: AuthenticatedUser,
  ): AuthenticatedUser {
    return user;
  }

  @Post('sessions/revoke')
  @HttpCode(HttpStatus.OK)
  @RequireRecentAuthentication()
  @ApiOperation({
    operationId: 'revokeAllSessions',
    summary: 'Revoke all Firebase sessions for the current user',
    description:
      'Requires authentication within the previous ' +
      'five minutes. Revokes account-wide Firebase ' +
      'refresh-token sessions.',
  })
  @ApiOkResponse({
    type: RevokeSessionsResponseDto,
  })
  async revokeSessions(
    @CurrentIdentity()
    identity: VerifiedFirebaseIdentity,
  ): Promise<RevokeSessionsResponse> {
    try {
      return await this.sessionService.revokeAll(identity);
    } catch (error) {
      throw toRequestAuthenticationHttpException(error);
    }
  }
}
