import { Controller, Header, HttpCode, HttpStatus, Logger, Post, Req, Res } from '@nestjs/common';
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

import { AuthenticationService, extractRequestBearerToken } from '../../../auth';
import { IdentityActivationService } from '../../application/identityActivation.service';
import { toActivationHttpException } from '../identityHttpError.mapper';

import { IdentityActivationResponseDto } from './dto/identityActivationResponse.dto';

import type { Request, Response } from 'express';

@ApiTags('Authentication')
@ApiBearerAuth()
@Controller('auth')
export class IdentityController {
  private readonly logger = new Logger(IdentityController.name);

  constructor(
    private readonly authenticationService: AuthenticationService,
    private readonly identityActivationService: IdentityActivationService,
  ) {}

  @Post('activate')
  @Header('Cache-Control', 'no-store')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    operationId: 'activateIdentity',

    summary: 'Activate a StageGate identity',

    description:
      'Verifies a Firebase ID token and transactionally ' +
      'provisions or resolves the corresponding StageGate user. ' +
      'Repeated requests are idempotent.',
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
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ): Promise<IdentityActivationResponse> {
    try {
      const idToken = extractRequestBearerToken(request);

      const identity = await this.authenticationService.verifyIdToken(idToken);

      return await this.identityActivationService.activate(identity);
    } catch (error) {
      const exception = toActivationHttpException(error);
      const status = exception.getStatus();
      if (status === parseInt(HttpStatus.UNAUTHORIZED.toString())) {
        response.setHeader('WWW-Authenticate', 'Bearer realm="stagegate"');
      }

      const exceptionResponse = exception.getResponse();

      const code =
        typeof exceptionResponse === 'object' &&
        'code' in exceptionResponse &&
        typeof exceptionResponse.code === 'string'
          ? exceptionResponse.code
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
