import { ApiProperty } from '@nestjs/swagger';

import { ActivatedUser, IdentityActivationResponse, UserStatus } from '@stagegate/contracts';

export class ActivatedUserDto implements ActivatedUser {
  @ApiProperty({
    description: 'Permanent StageGate application user ID',
    format: 'uuid',
    example: 'b2340fc1-2d4e-4a25-a087-1d1ef928edcb',
  })
  userId!: string;

  @ApiProperty({
    format: 'email',
    example: 'user@example.com',
  })
  email!: string;

  @ApiProperty({
    example: 'Example User',
  })
  displayName!: string;

  @ApiProperty({
    type: String,
    nullable: true,
    format: 'uri',
    example: 'https://example.com/avatar.png',
  })
  avatarUrl!: string | null;

  @ApiProperty({
    enum: UserStatus,
    enumName: 'UserStatus',
    example: UserStatus.ACTIVE,
  })
  status!: UserStatus;
}

export class IdentityActivationResponseDto implements IdentityActivationResponse {
  @ApiProperty({
    type: ActivatedUserDto,
  })
  user!: ActivatedUserDto;

  @ApiProperty({
    description: 'Whether a new StageGate user was provisioned',
    example: true,
  })
  created!: boolean;
}
