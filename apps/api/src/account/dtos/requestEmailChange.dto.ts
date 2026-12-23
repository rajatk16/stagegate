import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsString, MaxLength } from 'class-validator';

import { RequestEmailChangeRequest } from '@stagegate/contracts';

export class RequestEmailChangeDto implements RequestEmailChangeRequest {
  @ApiProperty({
    example: 'new@example.com',
    maxLength: 254,
  })
  @IsString()
  @IsEmail()
  @MaxLength(254)
  email!: string;
}
