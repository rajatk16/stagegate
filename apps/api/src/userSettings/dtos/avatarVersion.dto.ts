import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsInt, Min } from 'class-validator';

export class AvatarVersionDto {
  @ApiProperty({ minimum: 1 })
  @Transform(({ value }) => {
    if (typeof value === 'string' && /^[1-9]\d*$/u.test(value)) {
      return Number(value);
    }

    return value as number;
  })
  @IsInt()
  @Min(1)
  expectedVersion!: number;
}
