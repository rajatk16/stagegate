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
  SECURITY: '/app/security',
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
