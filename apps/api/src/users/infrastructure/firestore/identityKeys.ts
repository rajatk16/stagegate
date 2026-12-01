import { createHash } from "node:crypto";

import { InvalidAuthIdentityError } from "../../domain/errors/user.error";
import { Email } from "../../domain/valueObjects/email.vo";

const sha256 = (value: string): string => createHash('sha256')
  .update(value, 'utf8')
  .digest('hex');

export const validateFirebaseUid = (firebaseUid: string): void => {
  if (
    typeof firebaseUid !== 'string' ||
    firebaseUid.length === 0 ||
    firebaseUid.length > 128 ||
    firebaseUid.trim().length === 0
  ) {
    throw new InvalidAuthIdentityError();
  }
}

export const firebaseUidKey = (
  firebaseUid: string
): string => {
  validateFirebaseUid(firebaseUid);

  return sha256(`firebase:${firebaseUid}`);
}

export const identityEmailKey = (email: string): string => {
  const normalizedEmail = Email.from(email).toString();

  return sha256(`email:${normalizedEmail}`);
}
