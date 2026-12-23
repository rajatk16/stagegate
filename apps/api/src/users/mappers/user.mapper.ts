import { Timestamp } from 'firebase-admin/firestore';

import { User } from '../entities';
import { UserDataIntegrityError } from '../errors';

import type { UserDocument } from '../types';
import type { UserDto } from '@stagegate/contracts';

export const toUserDocument = (user: User): UserDocument => {
  const snapshot = user.toSnapshot();

  return {
    id: snapshot.id,
    email: snapshot.email,
    displayName: snapshot.displayName,
    avatarUrl: snapshot.avatarUrl,
    avatarObjectPath: snapshot.avatarObjectPath,
    status: snapshot.status,
    createdAt: Timestamp.fromDate(snapshot.createdAt),
    updatedAt: Timestamp.fromDate(snapshot.updatedAt),
    version: snapshot.version,
    deactivatedAt: snapshot.deactivatedAt ? Timestamp.fromDate(snapshot.deactivatedAt) : null,
    reactivatedAt: snapshot.reactivatedAt ? Timestamp.fromDate(snapshot.reactivatedAt) : null,
    sessionRevocationJobId: snapshot.sessionRevocationJobId,
    sessionValidAfter: snapshot.sessionValidAfter,
    deletedAt: snapshot.deletedAt ? Timestamp.fromDate(snapshot.deletedAt) : null,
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
      !(document.updatedAt instanceof Timestamp) ||
      (document.deactivatedAt !== undefined &&
        document.deactivatedAt !== null &&
        !(document.deactivatedAt instanceof Timestamp)) ||
      (document.reactivatedAt !== undefined &&
        document.reactivatedAt !== null &&
        !(document.reactivatedAt instanceof Timestamp)) ||
      (document.sessionRevocationJobId !== undefined &&
        document.sessionRevocationJobId !== null &&
        typeof document.sessionRevocationJobId !== 'string') ||
      (document.sessionValidAfter !== undefined &&
        document.sessionValidAfter !== null &&
        typeof document.sessionValidAfter !== 'number') ||
      (document.deletedAt !== undefined &&
        document.deletedAt !== null &&
        !(document.deletedAt instanceof Timestamp))
    ) {
      throw new Error(`Invalid user document.`);
    }

    const user = User.restore({
      id: document.id,
      email: document.email,
      displayName: document.displayName,
      avatarUrl: document.avatarUrl,
      avatarObjectPath: document.avatarObjectPath ?? null,
      status: document.status,
      createdAt: document.createdAt.toDate(),
      updatedAt: document.updatedAt.toDate(),
      version: document.version,
      deactivatedAt: document.deactivatedAt?.toDate() ?? null,
      reactivatedAt: document.reactivatedAt?.toDate() ?? null,
      sessionRevocationJobId: document.sessionRevocationJobId ?? null,
      sessionValidAfter: document.sessionValidAfter ?? null,
      deletedAt: document.deletedAt?.toDate() ?? null,
    });

    if (
      user.id.toString() !== documentId ||
      user.email.toString() !== document.email ||
      user.displayName !== document.displayName ||
      user.avatarUrl !== document.avatarUrl ||
      user.avatarObjectPath !== (document.avatarObjectPath ?? null)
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
