export const authQueryKeys = {
  all: ['auth'],
  me: (firebaseUid: string) => ['auth', 'me', firebaseUid],
};
