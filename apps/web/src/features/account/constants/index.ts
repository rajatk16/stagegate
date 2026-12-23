export const accountQueryKeys = {
  all: ['account'],
  details: (userId: string) => ['account', userId, 'details'],
  status: (uid: string) => ['account-identity', uid, 'status'],
};

export const accountEmailQueryKeys = {
  all: ['account-email'],
  status: (userId: string) => ['account-email', userId, 'status'],
};
