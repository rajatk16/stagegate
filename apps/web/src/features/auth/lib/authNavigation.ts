import { ACCOUNT_RECOVERY_ROUTES, ACCOUNT_ROUTES } from '@/features/account';

export const AUTH_ROUTES = {
  LOGIN: '/auth/login',
  REGISTER: '/auth/register',
  VERIFY_EMAIL: '/auth/verify-email',
  FORGOT_PASSWORD: '/auth/forgot-password',
  RESET_PASSWORD: '/auth/reset-password',
  EMAIL_ACTION: '/auth/action',
  STATUS: '/auth/status',
  APP: '/app',
  SPEAKER: '/speaker',
  SECURITY: ACCOUNT_ROUTES.SECURITY,
  RECOVER_ACCOUNT: ACCOUNT_RECOVERY_ROUTES.RECOVERY_ACCOUNT,
  RECOVER_EMAIL: ACCOUNT_RECOVERY_ROUTES.RECOVER_EMAIL,
  DELETION_STATUS: ACCOUNT_RECOVERY_ROUTES.DELETION_STATUS,
  DELETION_ACCEPTED: ACCOUNT_RECOVERY_ROUTES.DELETION_ACCEPTED,
};

const ALLOWED_RETURN_ROOTS = [AUTH_ROUTES.APP, AUTH_ROUTES.SPEAKER];

export const getSafeReturnPath = (value: unknown): string => {
  if (
    typeof value !== 'string' ||
    !value.startsWith('/') ||
    value.startsWith('//') ||
    /[\\\r\n]/.test(value)
  ) {
    return AUTH_ROUTES.APP;
  }

  try {
    const url = new URL(value, window.location.origin);

    if (url.origin !== window.location.origin) {
      return AUTH_ROUTES.APP;
    }

    const allowed = ALLOWED_RETURN_ROOTS.some(
      (root) => url.pathname === root || url.pathname.startsWith(`${root}/`),
    );

    if (!allowed) {
      return AUTH_ROUTES.APP;
    }

    return url.pathname + url.search + url.hash;
  } catch {
    return AUTH_ROUTES.APP;
  }
};

export const getReturnPath = (state: unknown) => {
  if (typeof state === 'object' && state !== null && 'from' in state) {
    return state.from;
  }

  return undefined;
};
