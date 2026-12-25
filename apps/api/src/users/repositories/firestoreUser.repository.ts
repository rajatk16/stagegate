import { Injectable } from '@nestjs/common';
import {
  DocumentReference,
  DocumentSnapshot,
  Firestore,
  Timestamp,
  Transaction,
} from 'firebase-admin/firestore';

import { UserStatus } from '@stagegate/contracts';

import { FirebaseService } from '../../firebase/services/firebase.service';
import { USER_COLLECTIONS } from '../constants';
import { User } from '../entities/user.entity';
import { UserErrorCode } from '../enums';
import {
  ConcurrentUserModificationError,
  EmailAlreadyInUseError,
  IdentityConflictError,
  InvalidAuthIdentityError,
  InvalidUserStateError,
  UserAlreadyExistsError,
  UserDataIntegrityError,
  UserDomainError,
  UserNotFoundError,
  UserPersistenceError,
} from '../errors';
import { toUserDocument, toUserDomain } from '../mappers';
import {
  AuthUserDocument,
  ProvisionUserInput,
  ProvisionUserResult,
  SaveUserInput,
  UserEmailDocument,
} from '../types';
import { firebaseUidKey, identityEmailKey } from '../utils';
import { Email, UserId } from '../valueObjects';

import { UserRepository } from './user.repository';

@Injectable()
export class FirestoreUserRepository implements UserRepository {
  constructor(private readonly firebase: FirebaseService) {}

  private get db(): Firestore {
    return this.firebase.firestore;
  }

  async findById(id: UserId): Promise<User | null> {
    return this.execute(async () => {
      const snapshot = await this.userRef(id).get();

      return snapshot.exists ? this.readUser(snapshot) : null;
    });
  }

  async findByEmail(email: Email): Promise<User | null> {
    return this.execute(() =>
      this.db.runTransaction(
        async (transaction) => {
          const mapping = await transaction.get(this.emailRef(email));

          if (!mapping.exists) {
            return null;
          }

          const user = await this.readMappedUser(transaction, mapping);

          if (!user.email.equals(email)) {
            throw new UserDataIntegrityError();
          }

          return user;
        },
        { readOnly: true },
      ),
    );
  }

  async findByFirebaseUid(firebaseUid: string): Promise<User | null> {
    return this.execute(() =>
      this.db.runTransaction(
        async (transaction) => {
          const mapping = await transaction.get(this.authRef(firebaseUid));

          if (!mapping.exists) {
            const deletedIdentity = await transaction.get(this.deletedIdentityRef(firebaseUid));

            this.assertIdentityNotDeleted(deletedIdentity);

            return null;
          }

          this.assertAuthMapping(mapping, firebaseUid);

          const user = await this.readMappedUser(transaction, mapping);

          const emailMapping = await transaction.get(this.emailRef(user.email));

          if (!emailMapping.exists || !this.mappingUserId(emailMapping).equals(user.id)) {
            throw new UserDataIntegrityError();
          }

          return user;
        },
        { readOnly: true },
      ),
    );
  }

  async provision(input: ProvisionUserInput): Promise<ProvisionUserResult> {
    const { firebaseUid, user } = input;

    if (user.version !== 1 || user.status !== UserStatus.ACTIVE) {
      throw new InvalidUserStateError();
    }

    const normalizedEmail = user.email.toString();

    const authRef = this.authRef(firebaseUid);
    const emailRef = this.emailRef(user.email);
    const reservationRef = this.db
      .collection('accountEmailReservations')
      .doc(identityEmailKey(normalizedEmail));
    const deletedIdentityRef = this.deletedIdentityRef(firebaseUid);
    const userRef = this.userRef(user.id);

    return this.execute(() =>
      this.db.runTransaction(
        async (transaction) => {
          const [authMapping, emailMapping, emailReservation, deletedIdentity] =
            await transaction.getAll(authRef, emailRef, reservationRef, deletedIdentityRef);

          if (!authMapping || !emailMapping || !emailReservation || !deletedIdentity) {
            throw new InvalidAuthIdentityError();
          }

          this.assertIdentityNotDeleted(deletedIdentity);

          if (authMapping.exists) {
            return this.resolveExistingUser(
              transaction,
              authMapping,
              emailMapping,
              firebaseUid,
              user.email,
            );
          }

          if (emailMapping.exists) {
            const existingUser = await this.readMappedUser(transaction, emailMapping);

            if (!existingUser.email.equals(user.email)) {
              throw new UserDataIntegrityError();
            }

            throw new EmailAlreadyInUseError();
          }

          if (emailReservation.exists) {
            throw new EmailAlreadyInUseError();
          }

          const existingUser = await transaction.get(userRef);

          if (existingUser.exists) {
            throw new UserAlreadyExistsError();
          }

          const document = toUserDocument(user);

          const authDocument: AuthUserDocument = {
            firebaseUid,
            userId: user.id.toString(),
            createdAt: document.createdAt,
          };

          const emailDocument: UserEmailDocument = {
            userId: user.id.toString(),
            createdAt: document.createdAt,
          };

          transaction.create(userRef, document);

          transaction.create(authRef, authDocument);

          transaction.create(emailRef, emailDocument);

          return {
            user,
            created: true,
          };
        },
        { maxAttempts: 5 },
      ),
    );
  }

  async save(input: SaveUserInput): Promise<User> {
    const { user, expectedVersion } = input;

    if (
      !Number.isSafeInteger(expectedVersion) ||
      expectedVersion < 1 ||
      user.version !== expectedVersion + 1
    ) {
      throw new InvalidUserStateError();
    }

    const reference = this.userRef(user.id);

    return this.execute(() =>
      this.db.runTransaction(
        async (transaction) => {
          const snapshot = await transaction.get(reference);

          if (!snapshot.exists) {
            throw new UserNotFoundError();
          }

          const current = this.readUser(snapshot);

          if (current.version !== expectedVersion) {
            throw new ConcurrentUserModificationError();
          }

          const currentState = current.toSnapshot();
          const nextState = user.toSnapshot();

          if (
            currentState.email !== nextState.email ||
            currentState.createdAt.getTime() !== nextState.createdAt.getTime() ||
            nextState.updatedAt.getTime() < currentState.updatedAt.getTime()
          ) {
            throw new InvalidUserStateError();
          }

          const profileChanged =
            current.displayName !== user.displayName || current.avatarUrl !== user.avatarUrl;
          const statusChanged = current.status !== user.status;

          if (profileChanged === statusChanged) {
            throw new InvalidUserStateError();
          }

          const validatedUser = profileChanged
            ? current.updateProfile(
                {
                  displayName: user.displayName,
                  avatarUrl: user.avatarUrl,
                },
                nextState.updatedAt,
              )
            : current.changeStatus(user.status, nextState.updatedAt);

          const emailMapping = await transaction.get(this.emailRef(current.email));

          if (!emailMapping.exists || !this.mappingUserId(emailMapping).equals(current.id)) {
            throw new UserDataIntegrityError();
          }

          transaction.update(reference, {
            displayName: validatedUser.displayName,
            avatarUrl: validatedUser.avatarUrl,
            status: validatedUser.status,
            updatedAt: Timestamp.fromDate(nextState.updatedAt),
            version: validatedUser.version,
            deactivatedAt: validatedUser.deactivatedAt
              ? Timestamp.fromDate(validatedUser.deactivatedAt)
              : null,
            deletedAt: validatedUser.deletedAt ? Timestamp.fromDate(validatedUser.deletedAt) : null,
          });

          return validatedUser;
        },
        {
          maxAttempts: 5,
        },
      ),
    );
  }

  private async resolveExistingUser(
    transaction: Transaction,
    authMapping: DocumentSnapshot,
    emailMapping: DocumentSnapshot,
    firebaseUid: string,
    requestedEmail: Email,
  ): Promise<ProvisionUserResult> {
    this.assertAuthMapping(authMapping, firebaseUid);

    const existingUser = await this.readMappedUser(transaction, authMapping);

    if (!existingUser.email.equals(requestedEmail)) {
      throw new IdentityConflictError();
    }

    if (!emailMapping.exists || !this.mappingUserId(emailMapping).equals(existingUser.id)) {
      throw new UserDataIntegrityError();
    }

    return {
      user: existingUser,
      created: false,
    };
  }

  private readUser(snapshot: DocumentSnapshot): User {
    return toUserDomain(snapshot.id, snapshot.data());
  }

  private async readMappedUser(transaction: Transaction, mapping: DocumentSnapshot): Promise<User> {
    const userId = this.mappingUserId(mapping);

    const userSnapshot = await transaction.get(this.userRef(userId));

    if (!userSnapshot.exists) {
      throw new UserDataIntegrityError();
    }

    return this.readUser(userSnapshot);
  }

  private mappingUserId(snapshot: DocumentSnapshot): UserId {
    try {
      const data = snapshot.data();

      if (
        !data ||
        typeof data['userId'] !== 'string' ||
        !(data['createdAt'] instanceof Timestamp)
      ) {
        throw new Error('Invalid identity mapping.');
      }

      const id = UserId.from(data['userId']);

      if (id.toString() !== data['userId']) {
        throw new Error('Non-canonical user identifier.');
      }

      return id;
    } catch (cause) {
      throw new UserDataIntegrityError({ cause });
    }
  }

  private assertAuthMapping(snapshot: DocumentSnapshot, firebaseUid: string): void {
    const data = snapshot.data();

    if (data?.['firebaseUid'] !== firebaseUid) {
      throw new UserDataIntegrityError();
    }
  }

  private assertIdentityNotDeleted(snapshot: DocumentSnapshot): void {
    if (snapshot.exists) {
      throw new UserDomainError(
        UserErrorCode.IDENTITY_DELETED,
        'This identity is no longer available.',
      );
    }
  }

  private userRef(id: UserId): DocumentReference {
    return this.db.collection(USER_COLLECTIONS.USERS).doc(id.toString());
  }

  private authRef(firebaseUid: string): DocumentReference {
    return this.db.collection(USER_COLLECTIONS.AUTH_USERS).doc(firebaseUidKey(firebaseUid));
  }

  private deletedIdentityRef(firebaseUid: string): DocumentReference {
    return this.db.collection('deletedAuthIdentities').doc(firebaseUidKey(firebaseUid));
  }

  private emailRef(email: Email): DocumentReference {
    return this.db.collection(USER_COLLECTIONS.USER_EMAILS).doc(identityEmailKey(email.toString()));
  }

  private async execute<T>(operation: () => Promise<T>): Promise<T> {
    try {
      return await operation();
    } catch (cause) {
      if (cause instanceof UserDomainError) {
        throw cause;
      }

      throw new UserPersistenceError({ cause });
    }
  }
}
