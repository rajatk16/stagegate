import { Injectable } from '@nestjs/common';

import { FirebaseService } from '../../firebase';
import { DELETION_COLLECTIONS, DELETION_CONFIG } from '../constants';
import { DeletionIntegrityError } from '../errors';
import { ClaimedDeletionJob } from '../types';

const isFirebaseUserNotFound = (error: unknown): boolean =>
  typeof error === 'object' &&
  error !== null &&
  'code' in error &&
  error.code === 'auth/user-not-found';

@Injectable()
export class AccountDeletionCleanupService {
  constructor(private readonly firebaseService: FirebaseService) {}

  deleteAuthIdentity = async (job: ClaimedDeletionJob): Promise<void> => {
    const auth = this.firebaseService.auth;

    try {
      await auth.updateUser(job.firebaseUid, { disabled: true });

      await auth.revokeRefreshTokens(job.firebaseUid);

      await auth.deleteUser(job.firebaseUid);
    } catch (error) {
      if (!isFirebaseUserNotFound(error)) {
        throw error;
      }
    }

    await this.assertAuthIdentityDeleted(job);
  };

  assertAuthIdentityDeleted = async (job: ClaimedDeletionJob): Promise<void> => {
    try {
      await this.firebaseService.auth.getUser(job.firebaseUid);
    } catch (error) {
      if (isFirebaseUserNotFound(error)) {
        return;
      }

      throw error;
    }

    throw new DeletionIntegrityError('FIREBASE_IDENTITY_STILL_EXISTS');
  };

  deleteStorage = async (
    job: ClaimedDeletionJob,
    checkpoint: () => Promise<void>,
  ): Promise<void> => {
    const bucket = this.firebaseService.storage.bucket();

    const prefix = `avatars/${job.userId}/`;

    for (;;) {
      await checkpoint();

      const [files] = await bucket.getFiles({
        prefix,
        maxResults: DELETION_CONFIG.CLEANUP_PAGE_SIZE,
        autoPaginate: false,
      });

      if (files.length === 0) {
        return;
      }

      for (const file of files) {
        await checkpoint();

        await file.delete({
          ignoreNotFound: true,
        });
      }
    }
  };

  deletePersonalData = async (
    job: ClaimedDeletionJob,
    checkpoint: () => Promise<void>,
  ): Promise<void> => {
    const db = this.firebaseService.firestore;

    const userRef = db.collection(DELETION_COLLECTIONS.USERS).doc(job.userId);

    const collections = await userRef.listCollections();

    for (const collection of collections) {
      for (;;) {
        await checkpoint();

        const snapshot = await collection.limit(DELETION_CONFIG.CLEANUP_PAGE_SIZE).get();

        if (snapshot.empty) {
          break;
        }

        for (const document of snapshot.docs) {
          await checkpoint();

          await db.recursiveDelete(document.ref);
        }
      }
    }
  };
}
