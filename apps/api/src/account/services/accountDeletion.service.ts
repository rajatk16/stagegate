import { Injectable } from '@nestjs/common';

import { UserStatus } from '@stagegate/contracts';

import { FirebaseService } from '../../firebase';
import { UserDocument } from '../../users';
import { AccountDeletionJob } from '../types';

@Injectable()
export class AccountDeletionService {
  constructor(private readonly firebaseService: FirebaseService) {}

  cleanup = async (job: AccountDeletionJob): Promise<void> => {
    const db = this.firebaseService.firestore;

    const userRef = db.collection('users').doc(job.userId);

    const snapshot = await userRef.get();

    if (!snapshot.exists || (snapshot.data() as UserDocument).status !== UserStatus.DELETED) {
      throw new Error('Account is not eligible for deletion cleanup.');
    }

    try {
      await this.firebaseService.auth.deleteUser(job.firebaseUid);
    } catch (error) {
      if ((error as { code?: string }).code !== 'auth/user-not-found') {
        throw error;
      }
    }

    await this.firebaseService.storage.bucket().deleteFiles({
      prefix: `avatars/${job.userId}/`,
    });

    await db.collection('userPreferences').doc(job.userId).delete();

    await db.collection('accountEmailChanges').doc(job.userId).delete();
  };
}
