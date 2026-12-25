import { ApiProperty } from '@nestjs/swagger';
import { Equals, IsString } from 'class-validator';

import { ACCOUNT_DELETION_CONFIRMATION, DeleteAccountRequest } from '@stagegate/contracts';

export class DeleteAccountDto implements DeleteAccountRequest {
  @ApiProperty({
    example: ACCOUNT_DELETION_CONFIRMATION,
  })
  @IsString()
  @Equals(ACCOUNT_DELETION_CONFIRMATION)
  confirmation!: typeof ACCOUNT_DELETION_CONFIRMATION;
}
