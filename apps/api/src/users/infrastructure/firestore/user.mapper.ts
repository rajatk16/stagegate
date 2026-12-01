import { Timestamp } from 'firebase-admin/firestore';

import { User } from '../../domain/entities/user.entity';
import { UserDataIntegrityError } from '../../domain/errors/user.error';

import type { UserDocument } from './user.documents';
import type { UserDto } from '@stagegate/contracts';

export const toUserDocument = (user: User): UserDocument => {
  const snapshot = user.toSnapshot();

  return {
    id: snapshot.id,
    email: snapshot.email,
    displayName: snapshot.displayName,
    avatarUrl: snapshot.avatarUrl,
    status: snapshot.status,
    createdAt: Timestamp.fromDate(snapshot.createdAt),
    updatedAt: Timestamp.fromDate(snapshot.updatedAt),
    version: snapshot.version,
  };
};

export const toUserDomain = (documentId: string, data: unknown): User => {
  try {
    if (typeof data !== 'object' || data === null) {
      throw new Error('Missing user document.');
    }

    const document = data as UserDocument;

    if (
      document.id !== documentId ||
      !(document.createdAt instanceof Timestamp) ||
      !(document.updatedAt instanceof Timestamp)
    ) {
      throw new Error(`Invalid user document.`);
    }

    const user = User.restore({
      id: document.id,
      email: document.email,
      displayName: document.displayName,
      avatarUrl: document.avatarUrl,
      status: document.status,
      createdAt: document.createdAt.toDate(),
      updatedAt: document.updatedAt.toDate(),
      version: document.version,
    });

    if (
      user.id.toString() !== documentId ||
      user.email.toString() !== document.email ||
      user.displayName !== document.displayName ||
      user.avatarUrl !== document.avatarUrl
    ) {
      throw new Error('Non-canonical user document.');
    }

    return user;
  } catch (cause) {
    throw new UserDataIntegrityError({ cause });
  }
};

export const toUserDto = (user: User): UserDto => {
  const snapshot = user.toSnapshot();

  return {
    id: snapshot.id,
    email: snapshot.email,
    displayName: snapshot.displayName,
    avatarUrl: snapshot.avatarUrl,
    status: snapshot.status,
    createdAt: snapshot.createdAt.toISOString(),
    updatedAt: snapshot.updatedAt.toISOString(),
  };
};
