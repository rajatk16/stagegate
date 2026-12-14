import {
  Body,
  Controller,
  Delete,
  Get,
  Header,
  HttpCode,
  HttpStatus,
  Patch,
  Put,
  StreamableFile,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiBearerAuth, ApiBody, ApiConsumes, ApiOperation, ApiTags } from '@nestjs/swagger';
import { memoryStorage } from 'multer';

import {
  type AuthenticatedUser,
  USER_AVATAR_LIMITS,
  UserPreferences,
  UserProfile,
} from '@stagegate/contracts';

import { CurrentUser } from '../../auth';
import { AvatarVersionDto, UpdatePreferencesDto, UpdateProfileDto } from '../dtos';
import { UserSettingsService } from '../services';

@ApiTags('User Settings')
@ApiBearerAuth()
@Controller('users/me')
export class UserSettingsController {
  constructor(private readonly userSettingsService: UserSettingsService) {}

  @Get('profile')
  @ApiOperation({ summary: 'Retrieve current user profile.' })
  @Header('Cache-Control', 'private, no-store')
  getProfile(@CurrentUser() user: AuthenticatedUser): Promise<UserProfile> {
    return this.userSettingsService.getProfile(user.userId);
  }

  @Patch('profile')
  @ApiOperation({ summary: 'Update current user profile' })
  @Header('Cache-Control', 'private, no-store')
  updateProfile(@CurrentUser() user: AuthenticatedUser, @Body() body: UpdateProfileDto) {
    return this.userSettingsService.updateProfile(user.userId, body);
  }

  @Get('preferences')
  @ApiOperation({ summary: 'Retrieve user preferences.' })
  @Header('Cache-Control', 'private, no-store')
  getPreferences(@CurrentUser() user: AuthenticatedUser): Promise<UserPreferences> {
    return this.userSettingsService.getPreferences(user.userId);
  }

  @Patch('preferences')
  @ApiOperation({ summary: 'Update user preferences' })
  @Header('Cache-Control', 'private, no-store')
  updatePreferences(
    @CurrentUser() user: AuthenticatedUser,
    @Body() body: UpdatePreferencesDto,
  ): Promise<UserPreferences> {
    return this.userSettingsService.updatePreferences(user.userId, body);
  }

  @Put('avatar')
  @HttpCode(HttpStatus.OK)
  @Header('Cache-Control', 'private, no-store')
  @ApiOperation({ summary: 'Upload or replace user avatar' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      required: ['file', 'expectedVersion'],
      properties: {
        file: {
          type: 'string',
          format: 'binary',
        },
        expectedVersion: {
          type: 'integer',
          minimum: 1,
        },
      },
    },
  })
  @UseInterceptors(
    FileInterceptor('file', {
      storage: memoryStorage(),
      limits: {
        fileSize: USER_AVATAR_LIMITS.MAX_FILE_SIZE,
        files: 1,
        fields: 1,
        parts: 2,
      },
    }),
  )
  uploadAvatar(
    @CurrentUser() user: AuthenticatedUser,
    @Body() body: AvatarVersionDto,
    @UploadedFile() file: Express.Multer.File,
  ): Promise<UserProfile> {
    return this.userSettingsService.uploadAvatar(user.userId, body.expectedVersion, file);
  }

  @Delete('avatar')
  @Header('Cache-Control', 'private, no-store')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Remove current user avatar' })
  removeAvatar(
    @CurrentUser() user: AuthenticatedUser,
    @Body() body: AvatarVersionDto,
  ): Promise<UserProfile> {
    return this.userSettingsService.removeAvatar(user.userId, body.expectedVersion);
  }

  @Get('avatar/content')
  @Header('Cache-Control', 'private, no-store')
  @Header('X-Content-Type-Options', 'nosniff')
  @ApiOperation({ summary: 'Retrieve private avatar content' })
  async getAvatar(@CurrentUser() user: AuthenticatedUser): Promise<StreamableFile> {
    const buffer = await this.userSettingsService.getAvatar(user.userId);

    return new StreamableFile(buffer, {
      type: 'image/webp',
      disposition: 'inline; filename="avatar.webp"',
      length: buffer.length,
    });
  }
}
