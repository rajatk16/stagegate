import { ActionCodeOperation, applyActionCode, checkActionCode } from 'firebase/auth';

import { firebaseAuth } from '@/lib';

export type EmailActionResult = 'EMAIL_CHANGED' | 'EMAIL_RECOVERED';

export const applyAccountEmailAction = async (
  mode: string,
  oobCode: string,
): Promise<EmailActionResult> => {
  if (!oobCode || oobCode.length > 4096) {
    throw new Error('Invalid email action.');
  }

  const action = await checkActionCode(firebaseAuth, oobCode);

  if (
    mode === 'verifyAndChangeEmail' &&
    action.operation === ActionCodeOperation.VERIFY_AND_CHANGE_EMAIL
  ) {
    await applyActionCode(firebaseAuth, oobCode);

    return 'EMAIL_CHANGED';
  }

  if (mode === 'recoverEmail' && action.operation === ActionCodeOperation.RECOVER_EMAIL) {
    await applyActionCode(firebaseAuth, oobCode);

    return 'EMAIL_RECOVERED';
  }

  throw new Error('Unsupported email action.');
};
