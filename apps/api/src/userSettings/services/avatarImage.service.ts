import { HttpStatus, Injectable } from '@nestjs/common';
import sharp from 'sharp';

import { USER_AVATAR_LIMITS, UserSettingsErrorCode } from '@stagegate/contracts';

import { UserSettingsError } from '../errors';

import type { BufferedUploadFile, ProcessedAvatar } from '../types';

const ALLOWED_FORMATS = new Set(['jpeg', 'png', 'webp']);

@Injectable()
export class AvatarImageService {
  async process(file: BufferedUploadFile | undefined): Promise<ProcessedAvatar> {
    if (!file?.buffer?.length) {
      throw new UserSettingsError(
        HttpStatus.BAD_REQUEST,
        UserSettingsErrorCode.AVATAR_REQUIRED,
        'Select an image to upload.',
      );
    }

    if (file.buffer.length > USER_AVATAR_LIMITS.MAX_FILE_SIZE) {
      throw new UserSettingsError(
        HttpStatus.PAYLOAD_TOO_LARGE,
        UserSettingsErrorCode.AVATAR_TOO_LARGE,
        'Avatar images must be smaller than 5 MiB.',
      );
    }

    try {
      const image = sharp(file.buffer, {
        failOn: 'warning',
        limitInputPixels: USER_AVATAR_LIMITS.MAX_INPUT_PIXELS,
      });

      const metadata = await image.metadata();

      if (!ALLOWED_FORMATS.has(metadata.format)) {
        throw new UserSettingsError(
          HttpStatus.UNSUPPORTED_MEDIA_TYPE,
          UserSettingsErrorCode.AVATAR_INVALID_FORMAT,
          'Only JPEG, PNG and WebP images are supported.',
        );
      }

      if (
        !metadata.width ||
        !metadata.height ||
        (metadata.pages ?? 1) > 1 ||
        metadata.width * metadata.height > USER_AVATAR_LIMITS.MAX_INPUT_PIXELS
      ) {
        throw new Error('Invalid image dimensions.');
      }

      const buffer = await image
        .rotate()
        .resize(USER_AVATAR_LIMITS.OUTPUT_WIDTH, USER_AVATAR_LIMITS.OUTPUT_HEIGHT, {
          fit: 'cover',
          position: 'centre',
        })
        .webp({
          quality: USER_AVATAR_LIMITS.OUTPUT_QUALITY,
        })
        .toBuffer();

      return {
        buffer,
        contentType: 'image/webp',
        width: USER_AVATAR_LIMITS.OUTPUT_WIDTH,
        height: USER_AVATAR_LIMITS.OUTPUT_HEIGHT,
      };
    } catch (error) {
      if (error instanceof UserSettingsError) {
        throw error;
      }

      throw new UserSettingsError(
        HttpStatus.UNPROCESSABLE_ENTITY,
        UserSettingsErrorCode.AVATAR_INVALID_IMAGE,
        'The image could not be processed.',
      );
    }
  }
}
