import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsEmail, IsString, MaxLength } from 'class-validator';

import { ChangeAccountEmailRequest } from '@stagegate/contracts';

export class ChangeEmailDto implements ChangeAccountEmailRequest {
  @ApiProperty({ example: 'alice.new@example.com' })
  @Transform(({ value }) =>
    typeof value === 'string' ? value.trim().toLowerCase() : String(value).trim().toLowerCase(),
  )
  @IsString()
  @IsEmail()
  @MaxLength(254)
  email!: string;
}
