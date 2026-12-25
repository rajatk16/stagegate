const AUTH_ROOT = '/auth';
const APP_ROOT = '/app';
const SPEAKER_ROOT = '/speaker';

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
  auth: {
    root: AUTH_ROOT,
    login: `${AUTH_ROOT}/${routeSegments.auth.login}`,
    register: `${AUTH_ROOT}/${routeSegments.auth.register}`,
    verifyEmail: `${AUTH_ROOT}/${routeSegments.auth.verifyEmail}`,
    forgotPassword: `${AUTH_ROOT}/${routeSegments.auth.forgotPassword}`,
    resetPassword: `${AUTH_ROOT}/${routeSegments.auth.resetPassword}`,
    emailAction: `${AUTH_ROOT}/${routeSegments.auth.emailAction}`,
    status: `${AUTH_ROOT}/${routeSegments.auth.status}`,
    recover: `${AUTH_ROOT}/${routeSegments.auth.recover}`,
    emailChangeRecovery: `${AUTH_ROOT}/${routeSegments.auth.emailChangeRecovery}`,
    deletionAccepted: `${AUTH_ROOT}/${routeSegments.auth.deletionAccepted}`,
  },
  app: {
    root: APP_ROOT,
    security: `${APP_ROOT}/${routeSegments.app.security}`,
    profile: `${APP_ROOT}/${routeSegments.app.profile}`,
    preferences: `${APP_ROOT}/${routeSegments.app.preferences}`,
    organization: (organizationSlug: string) =>
      `${APP_ROOT}/${encodeURIComponent(organizationSlug)}`,
    events: (organizationSlug: string) =>
      `${APP_ROOT}/${encodeURIComponent(organizationSlug)}/events`,
    event: (organizationSlug: string, eventSlug: string) =>
      `${APP_ROOT}/${encodeURIComponent(organizationSlug)}/events/${encodeURIComponent(eventSlug)}`,
  },
  speaker: {
    root: SPEAKER_ROOT,
    proposals: `${SPEAKER_ROOT}/${routeSegments.speaker.proposals}`,
  },
  unauthorized: '/unauthorized',
};
