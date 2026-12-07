import axios, { AxiosHeaders, CanceledError, type AxiosInstance } from 'axios';

import { firebaseAuth } from '@/lib/firebase';

import { AuthClientError, getAuthErrorCode, isTerminalSessionError } from '../lib';

import type { User } from 'firebase/auth';

declare module 'axios' {
  interface AxiosRequestConfig {
    skipAuthentication?: boolean;
    authRetry?: boolean;
    authPrincipal?: User;
    authGeneration?: number;
  }
}

interface AuthenticationInterceptorOptions {
  trustedOrigin: string;
  getGeneration: () => number;
  onSessionInvalidated: (error: unknown, principal: User) => void;
  onAccountRestricted: (error: unknown, principal: User) => void;
  canAuthenticateRequests: () => boolean;
}

const RESTRICTED_CODES = new Set([
  'ACCOUNT_SUSPENDED',
  'ACCOUNT_INACTIVE',
  'ACCOUNT_DELETED',
  'IDENTITY_CONFLICT',
  'EMAIL_NOT_VERIFIED',
]);

const canReplayRequest = (method: string | undefined): boolean =>
  ['GET', 'HEAD', 'OPTIONS'].includes((method ?? 'GET').toUpperCase());

export const installAuthInterceptors = (
  client: AxiosInstance,
  options: AuthenticationInterceptorOptions,
): (() => void) => {
  const refreshes = new WeakMap<User, Promise<string>>();

  const refreshToken = (principal: User): Promise<string> => {
    const existing = refreshes.get(principal);

    if (existing) {
      return existing;
    }

    const refresh = principal.getIdToken(true).finally(() => {
      refreshes.delete(principal);
    });

    refreshes.set(principal, refresh);

    return refresh;
  };

  const requestInterceptor = client.interceptors.request.use(async (config) => {
    const url = new URL(client.getUri(config), window.location.origin);

    if (url.origin !== options.trustedOrigin) {
      throw new Error('Untrusted API request origin.');
    }

    config.headers = AxiosHeaders.from(config.headers);

    config.headers.delete('Authorization');

    if (config.skipAuthentication) {
      return config;
    }

    await firebaseAuth.authStateReady();

    if (!options.canAuthenticateRequests()) {
      throw new CanceledError('Authentication session is unavailable');
    }

    const principal = firebaseAuth.currentUser;

    const generation = options.getGeneration();

    if (
      config.authRetry &&
      (config.authPrincipal !== principal || config.authGeneration !== generation)
    ) {
      throw new CanceledError('Authentication session changed.');
    }

    if (!principal) {
      throw new AuthClientError('AUTH_SESSION_CHANGED');
    }

    config.authPrincipal = principal;

    config.authGeneration = generation;

    try {
      const token = await principal.getIdToken();

      if (!options.canAuthenticateRequests()) {
        throw new CanceledError('Authentication session unavailable');
      }

      if (firebaseAuth.currentUser !== principal || options.getGeneration() !== generation) {
        throw new CanceledError('Authentication session changed.');
      }

      config.headers.set('Authorization', `Bearer ${token}`);

      return config;
    } catch (error) {
      if (isTerminalSessionError(error) && firebaseAuth.currentUser === principal) {
        options.onSessionInvalidated(error, principal);
      }

      throw error;
    }
  });

  const responseInterceptor = client.interceptors.response.use(
    (response) => {
      const config = response.config;

      if (
        config.authPrincipal &&
        (config.authPrincipal !== firebaseAuth.currentUser ||
          config.authGeneration !== options.getGeneration())
      ) {
        throw new CanceledError('Response belongs to an obsolete session.');
      }

      return response;
    },
    async (error: unknown) => {
      if (!axios.isAxiosError(error) || !error.config) {
        throw error;
      }

      const config = error.config;

      const principal = config.authPrincipal;

      if (!principal) {
        throw error;
      }

      if (
        firebaseAuth.currentUser !== principal ||
        config.authGeneration !== options.getGeneration()
      ) {
        throw new CanceledError('Authentication session changed.');
      }

      const code = getAuthErrorCode(error);

      if (isTerminalSessionError(error)) {
        options.onSessionInvalidated(error, principal);

        throw error;
      }

      if (RESTRICTED_CODES.has(code)) {
        options.onAccountRestricted(error, principal);

        throw error;
      }

      if (error.response?.status === 401 && code === 'ID_TOKEN_EXPIRED' && config.authRetry) {
        options.onSessionInvalidated(error, principal);

        throw error;
      }

      if (
        error.response?.status !== 401 ||
        code !== 'ID_TOKEN_EXPIRED' ||
        config.authRetry ||
        config.signal?.aborted
      ) {
        throw error;
      }

      try {
        await refreshToken(principal);
      } catch (refreshError) {
        if (isTerminalSessionError(refreshError) && firebaseAuth.currentUser === principal) {
          options.onSessionInvalidated(refreshError, principal);
        }

        throw refreshError;
      }

      if (
        firebaseAuth.currentUser !== principal ||
        config.authGeneration !== options.getGeneration() ||
        config.signal?.aborted
      ) {
        throw new CanceledError('Authentication session changed.');
      }

      if (!canReplayRequest(config.method)) {
        throw error;
      }

      config.authRetry = true;

      return client.request(config);
    },
  );

  return () => {
    client.interceptors.request.eject(requestInterceptor);

    client.interceptors.request.eject(responseInterceptor);
  };
};
