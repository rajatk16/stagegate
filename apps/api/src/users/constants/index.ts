import { UserStatus } from '@stagegate/contracts';

export const STATUS_TRANSITIONS: Readonly<Record<UserStatus, readonly UserStatus[]>> = {
  [UserStatus.ACTIVE]: [UserStatus.SUSPENDED, UserStatus.DEACTIVATED],
  [UserStatus.SUSPENDED]: [UserStatus.ACTIVE, UserStatus.DELETION_PENDING],
  [UserStatus.DEACTIVATED]: [UserStatus.ACTIVE, UserStatus.DELETION_PENDING],
  [UserStatus.DELETION_PENDING]: [UserStatus.DELETED],
  [UserStatus.DELETED]: [],
};

export const USER_COLLECTIONS = {
  USERS: 'users',
  AUTH_USERS: 'authUsers',
  USER_EMAILS: 'userEmails',
};

export const MAX_EMAIL_LENGTH = 254;
export const MAX_LOCAL_PART_LENGTH = 64;
export const LOCAL_PART_PATTERN = /^[a-z0-9!#$%&'*+/=?^_`{|}~.-]+$/i;
export const DOMAIN_LABEL_PATTERN = /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/i;

export const USER_REPOSITORY = Symbol('STAGEGATE_USER_REPOSITORY');
