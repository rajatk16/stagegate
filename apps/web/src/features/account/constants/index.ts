export const accountQueryKeys = {
  all: ['account'],
  session: (uid: string, generation: number) => ['account', uid, generation],
  status: (uid: string, generation: number) => [
    ...accountQueryKeys.session(uid, generation),
    'status',
  ],
  emailChange: (uid: string, generation: number) => [
    ...accountQueryKeys.session(uid, generation),
    'email-change',
    'active',
  ],
  emailRecovery: (uid: string, generation: number) => [
    ...accountQueryKeys.session(uid, generation),
    'email-change',
    'recovery',
  ],
  deletion: (uid: string, generation: number) => [
    ...accountQueryKeys.session(uid, generation),
    'deletion',
  ],
  details: (userId: string) => ['account', userId, 'details'],
};

export const accountEmailQueryKeys = {
  all: ['account-email'],
  status: (userId: string) => ['account-email', userId, 'status'],
};
