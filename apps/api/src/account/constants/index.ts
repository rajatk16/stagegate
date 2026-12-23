export const ACCOUNT_COLLECTION = {
  USERS: 'users',
  AUTH_USERS: 'authUsers',
  AUDIT_EVENTS: 'accountAuditEvents',
  SESSION_REVOCATION_JOBS: 'accountSessionRevocationJobs',
};

export const SESSION_REVOCATION_CONFIG = {
  POLL_INTERVAL_MS: 10_000,
  LEASE_DURATION_MS: 120_000,
  BATCH_SIZE: 10,
  MAX_ATTEMPTS: 12,
  INITIAL_RETRY_DELAY_MS: 15_000,
  MAX_RETRY_DELAY_MS: 3_600_000,
};

export const EMAIL_CHANGE_COLLECTIONS = {
  REQUESTS: 'accountEmailChanges',
  RESERVATIONS: 'accountEmailReservations',
  EMAILS: 'userEmails',
};

export const EMAIL_CHANGE_CONFIG = {
  REQUEST_TTL_MS: 24 * 60 * 60 * 1000,
};
