import { ACCOUNT_RECOVERY_ROUTES, ACCOUNT_ROUTES } from '@/features/account';

export const routeSegments = {
  auth: {
    login: 'login',
    register: 'register',
    verifyEmail: 'verify-email',
    forgotPassword: 'forgot-password',
    resetPassword: 'reset-password',
    emailAction: 'action',
    status: 'status',
    recover: 'recover-account',
    emailChangeRecovery: 'recover-email',
    deletionAccepted: 'deletion-accepted',
  },
  app: {
    security: 'security',
    profile: 'settings/profile',
    preferences: 'settings/preferences',
  },
  speaker: {
    proposals: 'proposals',
  },
};

export const paths = {
  home: '/',
  app: {
    root: '/app',
    account: {
      root: ACCOUNT_ROUTES.ROOT,
      profile: ACCOUNT_ROUTES.PROFILE,
      preferences: ACCOUNT_ROUTES.PREFERENCES,
      security: ACCOUNT_ROUTES.SECURITY,
      manage: ACCOUNT_ROUTES.MANAGE,
    },
    organization: (organizationSlug: string) => `/app/${encodeURIComponent(organizationSlug)}`,
    events: (organizationSlug: string) => `/app/${encodeURIComponent(organizationSlug)}/events`,
    event: (organizationSlug: string, eventSlug: string) =>
      `/app/${encodeURIComponent(organizationSlug)}/events/${encodeURIComponent(eventSlug)}`,
  },
  auth: {
    root: '/auth',
    login: `/auth/login`,
    register: `/auth/register`,
    verifyEmail: `/auth/verify-email`,
    forgotPassword: `/auth/forgot-password`,
    resetPassword: `/auth/reset-password`,
    emailAction: `/auth/action`,
    status: `/auth/status`,
    recoverAccount: ACCOUNT_RECOVERY_ROUTES.RECOVERY_ACCOUNT,
    recoverEmail: ACCOUNT_RECOVERY_ROUTES.RECOVER_EMAIL,
    deletionStatus: ACCOUNT_RECOVERY_ROUTES.DELETION_STATUS,
    deletionAccepted: ACCOUNT_RECOVERY_ROUTES.DELETION_ACCEPTED,
  },
  speaker: {
    root: '/speaker',
    proposals: `/speaker/proposals`,
  },
  unauthorized: '/unauthorized',
};
