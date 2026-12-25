import type { EmailChangeDocument } from './emailChangeDocument.type';
import type { UserStatus } from '@stagegate/contracts';

export interface EmailRecoveryInput {
  userId: string;
  firebaseUid: string;
  userStatus: UserStatus;
  persistedEmail: string;
  verifiedEmail: string;
  change: EmailChangeDocument | null;
}
