import { HttpStatus, Injectable } from '@nestjs/common';

import {
  isValidTimeZone,
  UserSettingsErrorCode,
  type UpdateUserPreferencesRequest,
  type UpdateUserProfileRequest,
  type UserPreferences,
  type UserProfile,
} from '@stagegate/contracts';

import { profileVersionConflict, UserSettingsError } from '../errors';
import { UserSettingsRepository } from '../repositories';

import { AvatarCleanupService } from './avatarCleanup.service';
import { AvatarImageService } from './avatarImage.service';
import { AvatarStorageService } from './avatarStorage.service';

import type { BufferedUploadFile } from '../types';

const avatarMetadataRejectionStatuses: readonly number[] = [
  HttpStatus.FORBIDDEN,
  HttpStatus.NOT_FOUND,
  HttpStatus.CONFLICT,
];

@Injectable()
export class UserSettingsService {
  constructor(
    private readonly repository: UserSettingsRepository,
    private readonly imageService: AvatarImageService,
    private readonly storageService: AvatarStorageService,
    private readonly cleanupService: AvatarCleanupService,
  ) {}

  getProfile(userId: string): Promise<UserProfile> {
    return this.repository.getProfile(userId);
  }

  updateProfile(userId: string, input: UpdateUserProfileRequest): Promise<UserProfile> {
    return this.repository.updateProfile(userId, input);
  }

  getPreferences(userId: string): Promise<UserPreferences> {
    return this.repository.getPreferences(userId);
  }

  updatePreferences(userId: string, input: UpdateUserPreferencesRequest): Promise<UserPreferences> {
    if (input.timezone !== undefined && !isValidTimeZone(input.timezone)) {
      throw new UserSettingsError(
        HttpStatus.BAD_REQUEST,
        UserSettingsErrorCode.INVALID_TIMEZONE,
        'Select a valid timezone.',
      );
    }

    return this.repository.updatePreferences(userId, input);
  }

  async uploadAvatar(
    userId: string,
    expectedVersion: number,
    file: BufferedUploadFile | undefined,
  ): Promise<UserProfile> {
    const current = await this.repository.getProfile(userId);

    if (current.version !== expectedVersion) {
      throw profileVersionConflict();
    }

    const image = await this.imageService.process(file);

    const objectPath = await this.storageService.upload(userId, image);

    try {
      const profile = await this.repository.replaceAvatar(userId, expectedVersion, objectPath);
      void this.cleanupService.processPendingJobs();

      return profile;
    } catch (error) {
      // These repository errors are raised before any metadata is written.
      if (
        error instanceof UserSettingsError &&
        avatarMetadataRejectionStatuses.includes(error.getStatus())
      ) {
        await this.storageService.removeBestEffort(userId, objectPath);
      }

      // For ambiguous infrastructure failures, retain
      // the object for reconciliation rather than risk
      // deleting an avatar whose transaction committed.
      throw error;
    }
  }

  async removeAvatar(userId: string, expectedVersion: number): Promise<UserProfile> {
    const profile = await this.repository.replaceAvatar(userId, expectedVersion, null);
    void this.cleanupService.processPendingJobs();

    return profile;
  }

  async getAvatar(userId: string): Promise<Buffer> {
    const objectPath = await this.repository.getAvatarObjectPath(userId);

    if (!objectPath) {
      throw new UserSettingsError(
        HttpStatus.NOT_FOUND,
        UserSettingsErrorCode.AVATAR_NOT_FOUND,
        'Avatar was not found.',
      );
    }

    return this.storageService.download(userId, objectPath);
  }
}
