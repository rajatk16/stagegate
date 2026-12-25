import { Injectable } from '@nestjs/common';
import { Timestamp } from 'firebase-admin/firestore';

import { FirebaseService } from '../../firebase';
import { firebaseUidKey, identityEmailKey } from '../../users';
import { DeletionIntegrityError } from '../errors';

@Injectable()
export class EmailRecoveryService {
  constructor(private readonly firebaseService: FirebaseService) {}

  releaseDeletedIdentityReservation = async (input: {
    userId: string;
    firebaseUid: string;
    email: string;
    requestId: string;
  }): Promise<boolean> => {
    const uidKey = firebaseUidKey(input.firebaseUid);

    try {
      await this.firebaseService.auth.getUser(input.firebaseUid);

      throw new DeletionIntegrityError('FIREBASE_IDENTITY_STILL_EXISTS');
    } catch (error) {
      const missing =
        typeof error === 'object' &&
        error !== null &&
        'code' in error &&
        error.code === 'auth/user-not-found';

      if (!missing) {
        throw error;
      }
    }

    const db = this.firebaseService.firestore;

    return db.runTransaction(async (tx) => {
      const tombstoneRef = db.collection('deletedAuthIdentities').doc(uidKey);
      const userRef = db.collection('users').doc(input.userId);
      const reservationRef = db
        .collection('accountEmailReservations')
        .doc(identityEmailKey(input.email));
      const changeRef = db.collection('accountEmailChanges').doc(input.userId);

      const [tombstone, user, reservation, change] = await tx.getAll(
        tombstoneRef,
        userRef,
        reservationRef,
        changeRef,
      );

      if (
        !tombstone?.exists ||
        tombstone.data()?.['userId'] !== input.userId ||
        !tombstone.data()?.['completedt'] ||
        user?.exists
      ) {
        throw new DeletionIntegrityError('RESERVATION_RELEASE_UNSAFE');
      }

      if (!reservation?.exists) {
        return false;
      }

      const data = reservation.data();

      if (
        data?.['userId'] !== input.userId ||
        data['firebaseUid'] !== input.firebaseUid ||
        data['requestId'] !== input.requestId
      ) {
        throw new DeletionIntegrityError('RESERVATION_OWNER_MISMATCH');
      }

      if (
        change?.exists &&
        (change.data()?.['userId'] !== input.userId ||
          change.data()?.['firebaseUid'] !== input.firebaseUid ||
          change.data()?.['requestId'] !== input.requestId)
      ) {
        throw new DeletionIntegrityError('EMAIL_CHANGE_OWNER_MISMATCH');
      }

      tx.delete(reservationRef);

      if (change?.exists) {
        tx.delete(changeRef);
      }

      tx.create(db.collection('accountAuditEvents').doc(), {
        userId: input.userId,
        requestId: input.requestId,
        action: 'ORPHANED_EMAIL_RESERVATION_RELEASED',
        createdAt: Timestamp.now(),
      });

      return true;
    });
  };
}
