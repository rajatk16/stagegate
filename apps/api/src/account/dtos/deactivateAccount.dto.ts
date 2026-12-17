import { ApiProperty } from '@nestjs/swagger';
import { Equals, IsInt, Min } from 'class-validator';

import type { DeactivateAccountRequest } from '@stagegate/contracts';

export class DeactivateAccountDto implements DeactivateAccountRequest {
  @ApiProperty({ enum: ['DEACTIVATE'] })
  @Equals('DEACTIVATE')
  confirmation!: 'DEACTIVATE';

  @ApiProperty({ minimum: 1 })
  @IsInt()
  @Min(1)
  expectedVersion!: number;
}
