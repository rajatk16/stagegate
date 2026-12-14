import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsInt, IsString, Matches, MaxLength, Min, MinLength } from 'class-validator';

import { UpdateUserProfileRequest, USER_PROFILE_LIMITS } from '@stagegate/contracts';

export class UpdateProfileDto implements UpdateUserProfileRequest {
  @ApiProperty({
    example: 'Alice Smith',
    minLength: 1,
    maxLength: 100,
  })
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value) as string)
  @IsString()
  @MinLength(USER_PROFILE_LIMITS.DISPLAY_NAME_MIN_LENGTH)
  @MaxLength(USER_PROFILE_LIMITS.DISPLAY_NAME_MAX_LENGTH)
  @Matches(/^[^\p{Cc}\p{Cs}]+$/u)
  displayName!: string;

  @ApiProperty({
    example: 1,
    minimum: 1,
  })
  @IsInt()
  @Min(1)
  expectedVersion!: number;
}
