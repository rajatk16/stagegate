import { ApiProperty } from '@nestjs/swagger';

import {
  UserStatus,
  type AuthenticatedUser,
  type RevokeSessionsResponse,
} from '@stagegate/contracts';

export class AuthenticatedUserDto implements AuthenticatedUser {
  @ApiProperty({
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
    enum: [UserStatus.ACTIVE],
    example: UserStatus.ACTIVE,
  })
  status!: UserStatus.ACTIVE;
}

export class RevokeSessionsResponseDto implements RevokeSessionsResponse {
  @ApiProperty({
    type: Boolean,
    enum: [true],
    example: true,
  })
  revoked!: true;

  @ApiProperty({
    enum: ['ALL'],
    example: 'ALL',
  })
  scope!: 'ALL';
}
