import { paths } from '@/app/router/paths';

export const AUTH_ROUTES = {
  LOGIN: paths.auth.login,
  REGISTER: paths.auth.register,
  VERIFY_EMAIL: paths.auth.verifyEmail,
  FORGOT_PASSWORD: paths.auth.forgotPassword,
  RESET_PASSWORD: paths.auth.resetPassword,
  EMAIL_ACTION: paths.auth.emailAction,
  STATUS: paths.auth.status,
  APP: paths.app.root,
  SPEAKER: paths.speaker.root,
  SECURITY: paths.app.security,
  RECOVER_ACCOUNT: paths.auth.recover,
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

    if (url.pathname === paths.auth.emailChangeRecovery) {
      return paths.auth.emailChangeRecovery;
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
