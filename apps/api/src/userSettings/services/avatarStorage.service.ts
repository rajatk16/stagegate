import { randomUUID } from 'node:crypto';

import { HttpStatus, Injectable, Logger } from '@nestjs/common';

import { UserSettingsErrorCode } from '@stagegate/contracts';

import { FirebaseService } from '../../firebase';
import { UserSettingsError } from '../errors';
import { ProcessedAvatar } from '../types';

@Injectable()
export class AvatarStorageService {
  private readonly logger = new Logger(AvatarStorageService.name);

  constructor(private readonly firebase: FirebaseService) {}

  private get bucket() {
    return this.firebase.storage.bucket();
  }

  private assertOwnedPath(userId: string, objectPath: string): void {
    const prefix = `avatars/${userId}/`;

    const filename = objectPath.slice(prefix.length);

    if (!objectPath.startsWith(prefix) || !/^[a-f0-9-]{36}\.webp$/u.test(filename)) {
      throw new UserSettingsError(
        HttpStatus.INTERNAL_SERVER_ERROR,
        UserSettingsErrorCode.USER_SETTINGS_DATA_INTEGRITY,
        'Invalid avatar reference.',
      );
    }
  }

  async upload(userId: string, image: ProcessedAvatar): Promise<string> {
    const objectPath = `avatars/${userId}/${randomUUID()}.webp`;

    try {
      await this.bucket.file(objectPath).save(image.buffer, {
        resumable: false,
        metadata: {
          contentType: image.contentType,
          cacheControl: 'private, no-store',
        },
        preconditionOpts: {
          ifGenerationMatch: 0,
        },
      });

      return objectPath;
    } catch {
      throw new UserSettingsError(
        HttpStatus.SERVICE_UNAVAILABLE,
        UserSettingsErrorCode.AVATAR_STORAGE_UNAVAILABLE,
        'Avatar storage is temporarily unavailable.',
      );
    }
  }

  async download(userId: string, objectPath: string): Promise<Buffer> {
    this.assertOwnedPath(userId, objectPath);

    try {
      const [buffer] = await this.bucket.file(objectPath).download();

      return buffer;
    } catch (error) {
      if ((error as { code?: number }).code === 404) {
        throw new UserSettingsError(
          HttpStatus.NOT_FOUND,
          UserSettingsErrorCode.AVATAR_NOT_FOUND,
          'Avatar was not found.',
        );
      }

      throw new UserSettingsError(
        HttpStatus.SERVICE_UNAVAILABLE,
        UserSettingsErrorCode.AVATAR_STORAGE_UNAVAILABLE,
        'Avatar storage is temporarily unavailable.',
      );
    }
  }

  async remove(userId: string, objectPath: string): Promise<void> {
    this.assertOwnedPath(userId, objectPath);

    await this.bucket.file(objectPath).delete({
      ignoreNotFound: true,
    });
  }

  async removeBestEffort(userId: string, objectPath: string): Promise<void> {
    try {
      await this.remove(userId, objectPath);
    } catch {
      this.logger.warn('Avatar object cleanup requires retry.');
    }
  }
}
