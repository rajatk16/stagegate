import { Controller, HttpCode, HttpStatus, Logger, Post } from '@nestjs/common';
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

import { IdentityActivationResponse } from '@stagegate/contracts';

import { CurrentIdentity, IdentityOnly } from '../../auth';
import { IdentityActivationResponseDto } from '../dtos';
import { toActivationHttpException } from '../mappers';
import { IdentityActivationService } from '../services';

import type { VerifiedFirebaseIdentity } from '../../auth';

@ApiTags('Authentication')
@ApiBearerAuth()
@Controller('auth')
export class IdentityController {
  private readonly logger = new Logger(IdentityController.name);

  constructor(private readonly identityActivationService: IdentityActivationService) {}

  @Post('activate')
  @IdentityOnly()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    operationId: 'activateIdentity',
    summary: 'Activate a StageGate identity',
    description:
      'Verifies a Firebase ID token and transactionally provisions or resolves the corresponding StageGate user. Repeated requests are idempotent.',
  })
  @ApiOkResponse({
    description: 'Identity activated or existing user resolved',
    type: IdentityActivationResponseDto,
  })
  @ApiUnauthorizedResponse({
    description: 'Missing, invalid, expired or revoked credentials',
  })
  @ApiForbiddenResponse({
    description: 'Unverified email, unsupported provider or inactive account',
  })
  @ApiConflictResponse({
    description: 'The identity conflicts with an existing account',
  })
  @ApiInternalServerErrorResponse({
    description: 'Identity activation could not be completed',
  })
  @ApiServiceUnavailableResponse({
    description: 'Authentication or persistence temporarily unavailable',
  })
  async activate(
    @CurrentIdentity() identity: VerifiedFirebaseIdentity,
  ): Promise<IdentityActivationResponse> {
    try {
      return await this.identityActivationService.activate(identity);
    } catch (error) {
      const exception = toActivationHttpException(error);
      const status = exception.getStatus();
      const body: unknown = exception.getResponse();

      const code =
        typeof body === 'object' && body !== null && 'code' in body && typeof body.code === 'string'
          ? body.code
          : 'IDENTITY_ACTIVATION_FAILED';

      const log = {
        event: 'identity.activation.failed',
        statusCode: status,
        code,
      };

      if (status >= 500) {
        this.logger.error(log);
      } else {
        this.logger.warn(log);
      }

      throw exception;
    }
  }
}
