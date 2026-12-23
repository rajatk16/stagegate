export interface UpdateUserAvatarRequest {
  expectedVersion: number;
}

export interface RemoveUserAvatarRequest {
  expectedVersion: number;
}
export const USER_AVATAR_CONTENT_PATH = '/users/me/avatar/content';

export const isManagedUserAvatarUrl = (value: string): boolean =>
  /^\/users\/me\/avatar\/content\?v=[1-9]\d*$/u.test(value);
