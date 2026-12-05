import { Controller, Get, Header, HttpStatus, Res, VERSION_NEUTRAL } from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';

import { Public } from '../../auth';
import { RawResponse } from '../../common';
import { HealthResponseDto } from '../dtos';
import { HealthService } from '../services';

import type { Response } from 'express';

@ApiTags('Health')
@RawResponse()
@Public()
@Controller({
  path: 'health',
  version: VERSION_NEUTRAL,
})
export class HealthController {
  constructor(private readonly health: HealthService) {}

  @Get('live')
  @Header('Cache-Control', 'no-store')
  @ApiOperation({
    summary: 'Check application liveness',
  })
  @ApiOkResponse({
    type: HealthResponseDto,
  })
  getLiveness(): HealthResponseDto {
    return this.health.getLiveness();
  }

  @Get('ready')
  @Header('Cache-Control', 'no-store')
  @ApiOperation({
    summary: 'Check application readiness',
  })
  @ApiOkResponse({
    type: HealthResponseDto,
  })
  async getReadiness(@Res({ passthrough: true }) response: Response): Promise<HealthResponseDto> {
    const readiness = await this.health.getReadiness();

    response.status(readiness.status === 'ok' ? HttpStatus.OK : HttpStatus.SERVICE_UNAVAILABLE);

    return readiness;
  }
}
