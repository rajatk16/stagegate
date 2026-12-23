export const PASSWORD_POLICY = {
  MIN_LENGTH: 12,
  MAX_LENGTH: 32,
};

export const isValidPassword = (password: string): boolean => {
  const length = Array.from(password).length;

  return length >= PASSWORD_POLICY.MIN_LENGTH && length <= PASSWORD_POLICY.MAX_LENGTH;
};
