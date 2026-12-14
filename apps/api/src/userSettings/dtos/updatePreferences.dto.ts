import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsEnum,
  IsInt,
  IsObject,
  IsString,
  MaxLength,
  Min,
  ValidateIf,
  ValidateNested,
} from 'class-validator';

import { UserLanguage, UserTheme, type UpdateUserPreferencesRequest } from '@stagegate/contracts';

import { UpdateNotificationPreferencesDto } from './updateNotificationPreferences.dto';

export class UpdatePreferencesDto implements UpdateUserPreferencesRequest {
  @ApiPropertyOptional({ example: 'Asia/Kolkata' })
  @ValidateIf((_, value) => value !== undefined)
  @IsString()
  @MaxLength(100)
  timezone?: string;

  @ApiPropertyOptional({
    enum: UserLanguage,
  })
  @ValidateIf((_, value) => value !== undefined)
  @IsEnum(UserLanguage)
  language?: UserLanguage;

  @ApiPropertyOptional({ enum: UserTheme })
  @ValidateIf((_, value) => value !== undefined)
  @IsEnum(UserTheme)
  theme?: UserTheme;

  @ApiPropertyOptional({
    type: UpdateNotificationPreferencesDto,
  })
  @ValidateIf((_, value) => value !== undefined)
  @IsObject()
  @ValidateNested()
  @Type(() => UpdateNotificationPreferencesDto)
  notifications?: UpdateNotificationPreferencesDto;

  @ApiProperty({ minimum: 0 })
  @IsInt()
  @Min(0)
  expectedVersion!: number;
}
