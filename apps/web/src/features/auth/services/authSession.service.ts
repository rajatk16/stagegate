import { onIdTokenChanged, type User } from 'firebase/auth';

import { firebaseAuth } from '@/lib/firebase';

import { authApi } from '../api';
import { useAuthStore } from '../hooks';
import {
  AuthClientError,
  authQueryKeys,
  getAuthErrorCode,
  isBlockedAccountError,
  isTerminalSessionError,
  normalizeAuthError,
} from '../lib';

import { firebaseAuthService, summarizeFirebaseUser } from './firebaseAuth.service';

import type { QueryClient } from '@tanstack/react-query';

export class AuthSessionService {
  private generation = 0;

  private revision = 0;

  private principal: User | null = null;

  private initialized = false;

  private stopped = true;

  private unsubscribe: (() => void) | undefined;

  private controller: AbortController | undefined;

  private logoutTask: Promise<void> | undefined;

  private pendingResolution:
    | {
        principal: User;
        promise: Promise<void>;
      }
    | undefined;

  constructor(private readonly queryClient: QueryClient) {}

  getGeneration = (): number => this.generation;

  start(): () => void {
    if (this.unsubscribe) {
      throw new Error('Authentication session service is already running.');
    }

    this.stopped = false;

    this.initialized = false;

    useAuthStore.getState().transition({
      status: 'INITIALIZING',
    });

    this.unsubscribe = onIdTokenChanged(
      firebaseAuth,

      (user) => {
        void this.handleIdentityChange(user);
      },

      (error) => {
        if (!this.stopped) {
          useAuthStore.getState().transition({
            status: 'ERROR',
            identity: null,
            error: normalizeAuthError(error),
          });
        }
      },
    );

    return () => {
      this.stop();
    };
  }

  canAuthenticateRequests = (): boolean =>
    !this.stopped &&
    !this.logoutTask &&
    this.initialized &&
    this.principal !== null &&
    this.principal === firebaseAuth.currentUser;

  async revalidateSession(): Promise<void> {
    const state = useAuthStore.getState().state;

    const principal = firebaseAuth.currentUser;

    if (state.status !== 'AUTHENTICATED' || !principal || !this.canAuthenticateRequests()) {
      return;
    }

    const generation = this.generation;

    const revision = this.revision;

    try {
      const user = await authApi.getMe();

      if (!this.isCurrent(principal, generation, revision)) {
        return;
      }

      this.queryClient.setQueryData(authQueryKeys.me(principal.uid), user);

      useAuthStore.getState().transition({
        status: 'AUTHENTICATED',
        identity: summarizeFirebaseUser(principal),
        user,
      });
    } catch (error) {
      if (!this.isCurrent(principal, generation, revision)) {
        return;
      }

      this.handleSessionError(error, principal);
    }
  }

  private stop(): void {
    this.stopped = true;

    this.generation += 1;

    this.revision += 1;

    this.controller?.abort();

    this.unsubscribe?.();

    this.unsubscribe = undefined;

    this.pendingResolution = undefined;
  }

  private isCurrent(user: User, generation: number, revision: number): boolean {
    return (
      this.isLivePrincipal(user) &&
      this.principal === user &&
      this.generation === generation &&
      this.revision === revision
    );
  }

  private isLivePrincipal(user: User): boolean {
    return !this.stopped && !this.logoutTask && firebaseAuth.currentUser === user;
  }

  private clearApplicationCache(): void {
    // Abort in-flight React Query operations before
    // discarding cached data from the previous account.
    void this.queryClient.cancelQueries();

    this.queryClient.clear();
  }

  private async handleIdentityChange(user: User | null): Promise<void> {
    if (this.stopped || this.logoutTask) {
      return;
    }

    const changed = !this.initialized || this.principal !== user;

    this.initialized = true;

    if (changed) {
      this.generation += 1;

      this.revision += 1;

      this.controller?.abort();

      this.pendingResolution = undefined;

      this.principal = user;

      this.clearApplicationCache();
    }

    if (!user) {
      useAuthStore.getState().reset();

      return;
    }

    if (!user.emailVerified) {
      this.controller?.abort();

      this.revision += 1;

      this.pendingResolution = undefined;

      this.clearApplicationCache();

      useAuthStore.getState().transition({
        status: 'EMAIL_UNVERIFIED',

        identity: summarizeFirebaseUser(user),
      });

      return;
    }

    const state = useAuthStore.getState().state;

    if (!changed && state.status === 'AUTHENTICATED') {
      const previousEmail = state.identity.email?.trim().toLowerCase();

      const currentEmail = user.email?.trim().toLowerCase();

      if (previousEmail !== currentEmail) {
        this.generation += 1;
        this.revision += 1;
        this.controller?.abort();
        this.pendingResolution = undefined;
        this.clearApplicationCache();

        await this.resolve(user, false);

        return;
      }

      useAuthStore.getState().transition({
        ...state,
        identity: summarizeFirebaseUser(user),
      });

      return;
    }

    if (!changed && (state.status === 'BLOCKED' || state.status === 'ERROR')) {
      // Wait for an explicit retry rather than creating
      // an automatic retry loop.
      return;
    }

    await this.resolve(user);
  }

  private resolve(user: User, allowActivation = true): Promise<void> {
    if (this.pendingResolution?.principal === user) {
      return this.pendingResolution.promise;
    }

    const promise = this.resolveApplicationUser(user, allowActivation).finally(() => {
      if (this.pendingResolution?.promise === promise) {
        this.pendingResolution = undefined;
      }
    });

    this.pendingResolution = {
      principal: user,
      promise,
    };

    return promise;
  }

  private async resolveApplicationUser(principal: User, allowActivation: boolean): Promise<void> {
    const generation = this.generation;

    const revision = ++this.revision;

    this.controller?.abort();

    const controller = new AbortController();

    this.controller = controller;

    const identity = summarizeFirebaseUser(principal);

    useAuthStore.getState().transition({
      status: 'RESOLVING',
      identity,
    });

    try {
      let user;

      try {
        user = await authApi.getMe(controller.signal);
      } catch (error) {
        if (!this.isCurrent(principal, generation, revision)) {
          return;
        }

        if (getAuthErrorCode(error) !== 'IDENTITY_NOT_ACTIVATED') {
          throw error;
        }

        if (!allowActivation) {
          throw new AuthClientError('IDENTITY_CONFLICT');
        }

        useAuthStore.getState().transition({
          status: 'ACTIVATING',
          identity,
        });

        await authApi.activate(controller.signal);

        if (!this.isCurrent(principal, generation, revision)) {
          return;
        }

        // GET /auth/me is the authoritative session
        // resolution boundary after activation.
        user = await authApi.getMe(controller.signal);
      }

      if (!this.isCurrent(principal, generation, revision)) {
        return;
      }

      if (!user.userId) {
        throw new AuthClientError('ACCOUNT_INACTIVE');
      }

      this.queryClient.setQueryData(authQueryKeys.me(principal.uid), user);

      useAuthStore.getState().transition({
        status: 'AUTHENTICATED',

        identity: summarizeFirebaseUser(principal),

        user,
      });
    } catch (error) {
      if (!this.isCurrent(principal, generation, revision)) {
        return;
      }

      this.handleSessionError(error, principal);
    }
  }

  async refreshSession(
    options: {
      allowActivation?: boolean;
    } = {},
  ): Promise<void> {
    const user = firebaseAuth.currentUser;

    if (!user || this.logoutTask) {
      return;
    }

    const generation = this.generation;

    const initialState = useAuthStore.getState().state;

    const allowActivation =
      options.allowActivation ??
      (initialState.status !== 'AUTHENTICATED' && initialState.status !== 'BLOCKED');

    try {
      const refreshedUser = await firebaseAuthService.reloadCurrentUser();

      if (this.stopped || firebaseAuth.currentUser !== user || this.generation !== generation) {
        return;
      }

      if (this.principal !== refreshedUser) {
        await this.handleIdentityChange(refreshedUser);
        return;
      }

      if (!refreshedUser.emailVerified) {
        await this.handleIdentityChange(refreshedUser);
        return;
      }

      await this.resolve(refreshedUser, allowActivation);
    } catch (error) {
      if (firebaseAuth.currentUser !== user || this.stopped || this.generation !== generation) {
        return;
      }

      if (isTerminalSessionError(error)) {
        this.invalidateSession(error, user);
        return;
      }

      this.revision += 1;
      this.controller?.abort();
      this.pendingResolution = undefined;
      this.clearApplicationCache();

      useAuthStore.getState().transition({
        status: isBlockedAccountError(error) ? 'BLOCKED' : 'ERROR',
        identity: summarizeFirebaseUser(user),
        error: normalizeAuthError(error),
      });
    }
  }

  private handleSessionError(error: unknown, principal: User): void {
    if (isTerminalSessionError(error)) {
      this.invalidateSession(error, principal);

      return;
    }

    if (isBlockedAccountError(error) || getAuthErrorCode(error) === 'EMAIL_NOT_VERIFIED') {
      this.restrictSession(error, principal);

      return;
    }

    this.generation += 1;
    this.revision += 1;
    this.controller?.abort();
    this.pendingResolution = undefined;
    this.clearApplicationCache();

    useAuthStore.getState().transition({
      status: 'ERROR',
      identity: summarizeFirebaseUser(principal),
      error: normalizeAuthError(error),
    });
  }

  invalidateSession = (_error: unknown, principal: User): void => {
    if (firebaseAuth.currentUser !== principal || this.stopped) {
      return;
    }

    void this.logout().catch(() => {
      // logout() already transitions to ERROR.
      // Never log raw Firebase or Axios errors here.
    });
  };

  restrictSession = (error: unknown, principal: User): void => {
    if (firebaseAuth.currentUser !== principal || this.stopped || this.logoutTask) {
      return;
    }

    this.generation += 1;

    this.revision += 1;

    this.controller?.abort();

    this.pendingResolution = undefined;

    this.clearApplicationCache();

    const identity = summarizeFirebaseUser(principal);

    if (getAuthErrorCode(error) === 'EMAIL_NOT_VERIFIED') {
      useAuthStore.getState().transition({
        status: 'EMAIL_UNVERIFIED',
        identity,
      });

      return;
    }

    useAuthStore.getState().transition({
      status: 'BLOCKED',
      identity,
      error: normalizeAuthError(error),
    });
  };

  logout(): Promise<void> {
    if (this.logoutTask) {
      return this.logoutTask;
    }

    this.generation += 1;

    this.revision += 1;

    this.controller?.abort();

    this.pendingResolution = undefined;

    this.clearApplicationCache();

    useAuthStore.getState().transition({
      status: 'INITIALIZING',
    });

    const task = Promise.resolve()
      .then(async () => {
        await firebaseAuthService.logout();

        this.principal = null;

        useAuthStore.getState().reset();
      })
      .catch((error: unknown) => {
        const user = firebaseAuth.currentUser;

        useAuthStore.getState().transition({
          status: 'ERROR',

          identity: user ? summarizeFirebaseUser(user) : null,

          error: normalizeAuthError(error),
        });

        throw error;
      })
      .finally(() => {
        this.logoutTask = undefined;
      });

    this.logoutTask = task;

    return task;
  }

  async revokeAllSessions(): Promise<void> {
    const state = useAuthStore.getState().state;

    const principal = firebaseAuth.currentUser;
    const generation = this.generation;

    if (state.status !== 'AUTHENTICATED' || !principal || !this.canAuthenticateRequests()) {
      throw new AuthClientError('AUTH_SESSION_CHANGED');
    }

    const token = await principal.getIdToken(true);

    if (
      firebaseAuth.currentUser !== principal ||
      this.generation !== generation ||
      !this.canAuthenticateRequests()
    ) {
      throw new AuthClientError('AUTH_SESSION_CHANGED');
    }

    await authApi.revokeSessions(token);

    if (firebaseAuth.currentUser === principal && this.generation === generation) {
      await this.logout();
    }
  }
}
