import { HttpStatus, Injectable } from '@nestjs/common';
import { DocumentSnapshot, Timestamp } from 'firebase-admin/firestore';

import {
  createDefaultUserPreferences,
  UpdateUserPreferencesRequest,
  UpdateUserProfileRequest,
  UserPreferences,
  UserProfile,
  UserSettingsErrorCode,
  UserStatus,
} from '@stagegate/contracts';

import { FirebaseService } from '../../firebase';
import { preferencesversionConflict, profileVersionConflict, UserSettingsError } from '../errors';
import { PendingAvatarCleanupJob, UserPreferencesDocument, UserProfileDocument } from '../types';

@Injectable()
export class UserSettingsRepository {
  constructor(private readonly firebase: FirebaseService) {}

  private get db() {
    return this.firebase.firestore;
  }

  private userRef(userId: string) {
    return this.db.collection('users').doc(userId);
  }

  private preferencesRef(userId: string) {
    return this.db.collection('userPreferences').doc(userId);
  }

  private readActiveUser(
    snapshot: DocumentSnapshot<UserProfileDocument>,
    userId: string,
  ): UserProfileDocument {
    if (!snapshot.exists) {
      throw new UserSettingsError(
        HttpStatus.NOT_FOUND,
        UserSettingsErrorCode.PROFILE_NOT_FOUND,
        'User profile was not found.',
      );
    }

    const user = snapshot.data();

    if (!user) {
      throw new UserSettingsError(
        HttpStatus.NOT_FOUND,
        UserSettingsErrorCode.PROFILE_NOT_FOUND,
        'User profile was not found.',
      );
    }

    if (user.id !== userId || !Number.isSafeInteger(user.version) || user.version < 1) {
      throw new UserSettingsError(
        HttpStatus.INTERNAL_SERVER_ERROR,
        UserSettingsErrorCode.USER_SETTINGS_DATA_INTEGRITY,
        'User profile could not be loaded.',
      );
    }

    if (user.status !== UserStatus.ACTIVE) {
      throw new UserSettingsError(
        HttpStatus.FORBIDDEN,
        UserSettingsErrorCode.PROFILE_NOT_FOUND,
        'User profile is unavailalble.',
      );
    }

    return user;
  }

  private toProfile(user: UserProfileDocument): UserProfile {
    return {
      userId: user.id,
      email: user.email,
      displayName: user.displayName,
      avatarUrl: user.avatarObjectPath
        ? `/users/me/avatar/content?v=${user.version.toString()}`
        : (user.avatarUrl ?? null),
      version: user.version,
      createdAt: user.createdAt.toDate().toISOString(),
      updatedAt: user.updatedAt.toDate().toISOString(),
    };
  }

  private toPreferences(
    userId: string,
    snapshot: DocumentSnapshot<UserPreferencesDocument>,
  ): UserPreferences {
    if (!snapshot.exists) {
      return createDefaultUserPreferences(userId);
    }

    const data = snapshot.data();

    if (!data) {
      return createDefaultUserPreferences(userId);
    }

    if (data.userId !== userId || !Number.isSafeInteger(data.version) || data.version < 1) {
      throw new UserSettingsError(
        HttpStatus.INTERNAL_SERVER_ERROR,
        UserSettingsErrorCode.USER_SETTINGS_DATA_INTEGRITY,
        'User preferences could not be loaded.',
      );
    }

    return {
      userId,
      timezone: data.timezone,
      language: data.language,
      theme: data.theme,
      notificationPreferences: {
        ...data.notifications,
      },
      version: data.version,
      updatedAt: data.updatedAt.toDate().toISOString(),
    };
  }

  async getProfile(userId: string): Promise<UserProfile> {
    const snapshot = await this.userRef(userId).get();

    return this.toProfile(
      this.readActiveUser(snapshot as DocumentSnapshot<UserProfileDocument>, userId),
    );
  }

  async getAvatarObjectPath(userId: string): Promise<string | null> {
    const snapshot = await this.userRef(userId).get();

    return (
      this.readActiveUser(snapshot as DocumentSnapshot<UserProfileDocument>, userId)
        .avatarObjectPath ?? null
    );
  }

  async updateProfile(userId: string, input: UpdateUserProfileRequest): Promise<UserProfile> {
    const ref = this.userRef(userId);

    return this.db.runTransaction(async (transaction) => {
      const snapshot = await transaction.get(ref);
      const user = this.readActiveUser(snapshot as DocumentSnapshot<UserProfileDocument>, userId);

      if (user.version !== input.expectedVersion) {
        throw profileVersionConflict();
      }

      if (user.displayName === input.displayName) {
        return this.toProfile(user);
      }

      const changes = {
        displayName: input.displayName,
        version: user.version + 1,
        updatedAt: Timestamp.now(),
      };

      transaction.update(ref, changes);

      return this.toProfile({
        ...user,
        ...changes,
      });
    });
  }

  async getPreferences(userId: string): Promise<UserPreferences> {
    const [user, preferences] = await this.db.getAll(
      this.userRef(userId),
      this.preferencesRef(userId),
    );

    this.readActiveUser(user as DocumentSnapshot<UserProfileDocument>, userId);

    return this.toPreferences(userId, preferences as DocumentSnapshot<UserPreferencesDocument>);
  }

  async updatePreferences(
    userId: string,
    input: UpdateUserPreferencesRequest,
  ): Promise<UserPreferences> {
    const userRef = this.userRef(userId);
    const preferencesRef = this.preferencesRef(userId);

    return this.db.runTransaction(async (transaction) => {
      const [user, snapshot] = await transaction.getAll(userRef, preferencesRef);

      this.readActiveUser(user as DocumentSnapshot<UserProfileDocument>, userId);

      const current = this.toPreferences(
        userId,
        snapshot as DocumentSnapshot<UserPreferencesDocument>,
      );

      if (current.version !== input.expectedVersion) {
        throw preferencesversionConflict();
      }

      const next: UserPreferencesDocument = {
        userId,
        timezone: input.timezone ?? current.timezone,
        language: input.language ?? current.language,
        theme: input.theme ?? current.theme,
        notifications: {
          ...current.notificationPreferences,
          ...input.notifications,
        },
        version: current.version + 1,
        updatedAt: Timestamp.now(),
      };

      transaction.set(preferencesRef, next);

      return {
        userId: next.userId,
        timezone: next.timezone,
        language: next.language,
        theme: next.theme,
        notificationPreferences: {
          ...next.notifications,
        },
        version: next.version,
        updatedAt: next.updatedAt.toDate().toISOString(),
      };
    });
  }

  async replaceAvatar(
    userId: string,
    expectedVersion: number,
    objectPath: string | null,
  ): Promise<UserProfile> {
    const ref = this.userRef(userId);

    const cleanupRef = this.db.collection('avatarCleanupJobs').doc();

    return this.db.runTransaction(async (transaction) => {
      const snapshot = await transaction.get(ref);
      const user = this.readActiveUser(snapshot as DocumentSnapshot<UserProfileDocument>, userId);

      if (user.version !== expectedVersion) {
        throw profileVersionConflict();
      }

      if (!objectPath && !user.avatarObjectPath && !user.avatarUrl) {
        return this.toProfile(user);
      }

      const changes = {
        avatarObjectPath: objectPath,
        avatarUrl: null,
        version: user.version + 1,
        updatedAt: Timestamp.now(),
      };

      transaction.update(ref, changes);

      if (user.avatarObjectPath && user.avatarObjectPath !== objectPath) {
        transaction.create(cleanupRef, {
          userId,
          objectPath: user.avatarObjectPath,
          createdAt: Timestamp.now(),
        });
      }

      return this.toProfile({
        ...user,
        ...changes,
      });
    });
  }

  async getAvatarCleanupJobs(): Promise<PendingAvatarCleanupJob[]> {
    const snapshot = await this.db
      .collection('avatarCleanupJobs')
      .orderBy('createdAt')
      .limit(25)
      .get();

    return snapshot.docs.map((job) => ({
      id: job.id,
      ...(job.data() as Omit<PendingAvatarCleanupJob, 'id'>),
    }));
  }

  async completeAvatarCleanupJob(jobId: string): Promise<void> {
    await this.db.collection('avatarCleanupJobs').doc(jobId).delete();
  }
}
