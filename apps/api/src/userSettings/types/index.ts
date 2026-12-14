import type {
  NotificationPreferences,
  UserLanguage,
  UserStatus,
  UserTheme,
} from '@stagegate/contracts';
import type { Timestamp } from 'firebase-admin/firestore';

export interface UserProfileDocument {
  id: string;
  email: string;
  displayName: string;
  avatarUrl: string | null;
  avatarObjectPath?: string | null;
  status: UserStatus;
  version: number;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export interface UserPreferencesDocument {
  userId: string;
  timezone: string;
  language: UserLanguage;
  theme: UserTheme;
  notifications: NotificationPreferences;
  version: number;
  updatedAt: Timestamp;
}

export interface AvatarCleanupJob {
  userId: string;
  objectPath: string;
  createdAt: Timestamp;
}

export interface PendingAvatarCleanupJob extends AvatarCleanupJob {
  id: string;
}

export interface ProcessedAvatar {
  buffer: Buffer;
  contentType: 'image/webp';
  width: number;
  height: number;
}

export interface BufferedUploadFile {
  readonly buffer?: Buffer;
}
