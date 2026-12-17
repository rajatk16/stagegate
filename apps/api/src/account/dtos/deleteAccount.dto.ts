import { ApiProperty } from '@nestjs/swagger';
import { Equals } from 'class-validator';

import { DeleteAccountRequest } from '@stagegate/contracts';

export class DeleteAccountDto implements DeleteAccountRequest {
  @ApiProperty({ enum: ['DELETE'] })
  @Equals('DELETE')
  confirmation!: 'DELETE';
}
