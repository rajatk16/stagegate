import { HttpException, HttpStatus } from '@nestjs/common';

import { UserSettingsErrorCode } from '@stagegate/contracts';

export class UserSettingsError extends HttpException {
  constructor(status: HttpStatus, code: UserSettingsErrorCode, message: string) {
    super({ code, message }, status);
  }
}

export const profileVersionConflict = (): UserSettingsError =>
  new UserSettingsError(
    HttpStatus.CONFLICT,
    UserSettingsErrorCode.PROFILE_VERSION_CONFLICT,
    'Your profile has changed. Reload it and try again.',
  );

export const preferencesversionConflict = (): UserSettingsError =>
  new UserSettingsError(
    HttpStatus.CONFLICT,
    UserSettingsErrorCode.PREFERENCES_VERSION_CONFLICT,
    'Your preferences have changed. Reload them and try again.',
  );
