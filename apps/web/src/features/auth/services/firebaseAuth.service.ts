import {
  applyActionCode,
  confirmPasswordReset,
  createUserWithEmailAndPassword,
  EmailAuthProvider,
  GoogleAuthProvider,
  linkWithCredential,
  linkWithPopup,
  reauthenticateWithCredential,
  reauthenticateWithPopup,
  reload,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updatePassword,
  updateProfile,
  verifyBeforeUpdateEmail,
  verifyPasswordResetCode,
  type User,
} from 'firebase/auth';

import { paths } from '@/app/router/paths';
import { firebaseAuth, firebaseRuntimeConfig } from '@/lib/firebase';

import { AuthClientError } from '../lib';

import type { FirebaseIdentitySummary } from '../types';

const requireCurrentUser = (): User => {
  const user = firebaseAuth.currentUser;

  if (!user) {
    throw new AuthClientError('AUTH_SESSION_CHANGED');
  }

  return user;
};

const assertCurrentUser = (expected: User): void => {
  if (firebaseAuth.currentUser !== expected) {
    throw new AuthClientError('AUTH_SESSION_CHANGED');
  }
};

const createGoogleProvider = () => {
  const provider = new GoogleAuthProvider();

  provider.setCustomParameters({
    prompt: 'select_account',
  });

  return provider;
};

export const summarizeFirebaseUser = (user: User): FirebaseIdentitySummary =>
  Object.freeze({
    uid: user.uid,
    email: user.email,
    emailVerified: user.emailVerified,
    providers: Object.freeze(user.providerData.map((provider) => provider.providerId)),
  });

export const sendEmailChangeVerification = async (email: string): Promise<void> => {
  const user = firebaseAuth.currentUser;

  if (!user) {
    throw new Error('Authentication is required.');
  }

  await verifyBeforeUpdateEmail(user, email, {
    url: `${window.location.origin}/auth/email-change`,
    handleCodeInApp: false,
  });
};

export const changeCurrentPassword = async (password: string): Promise<void> => {
  const user = firebaseAuth.currentUser;

  if (!user) {
    throw new Error('Authentication is required.');
  }

  await updatePassword(user, password);
};

export const firebaseAuthService = {
  async loginWithPassword(email: string, password: string): Promise<void> {
    await signInWithEmailAndPassword(firebaseAuth, email.trim(), password);
  },
  async loginWithGoogle(): Promise<void> {
    await signInWithPopup(firebaseAuth, createGoogleProvider());
  },
  async registerWithPassword(email: string, password: string, displayName: string): Promise<void> {
    const credential = await createUserWithEmailAndPassword(firebaseAuth, email.trim(), password);

    const user = credential.user;

    assertCurrentUser(user);

    await updateProfile(user, {
      displayName: displayName.trim(),
    });

    assertCurrentUser(user);

    await sendEmailVerification(user, {
      url: new URL(paths.auth.verifyEmail, firebaseRuntimeConfig.appOrigin).toString(),
      handleCodeInApp: false,
    });
  },
  async resendVerification(): Promise<void> {
    const user = requireCurrentUser();

    if (user.emailVerified) {
      return;
    }

    await sendEmailVerification(user, {
      url: new URL(paths.auth.verifyEmail, firebaseRuntimeConfig.appOrigin).toString(),
      handleCodeInApp: false,
    });
  },
  async reloadCurrentUser(): Promise<User> {
    const user = requireCurrentUser();

    await reload(user);

    assertCurrentUser(user);

    await user.getIdToken(true);

    assertCurrentUser(user);

    return user;
  },
  async verifyEmailCode(code: string): Promise<void> {
    await applyActionCode(firebaseAuth, code);
  },
  async requestPasswordReset(email: string): Promise<void> {
    try {
      await sendPasswordResetEmail(firebaseAuth, email.trim(), {
        url: new URL(paths.auth.login, firebaseRuntimeConfig.appOrigin).toString(),
        handleCodeInApp: false,
      });
    } catch (error) {
      if (
        typeof error === 'object' &&
        error !== null &&
        'code' in error &&
        error.code === 'auth/user-not-found'
      ) {
        return;
      }
      throw error;
    }
  },
  async validatePasswordResetCode(code: string): Promise<void> {
    await verifyPasswordResetCode(firebaseAuth, code);
  },
  async resetPassword(code: string, password: string): Promise<void> {
    await confirmPasswordReset(firebaseAuth, code, password);
  },
  async reauthenticateWithPassword(password: string): Promise<void> {
    const user = requireCurrentUser();

    if (!user.email) {
      throw new AuthClientError('EMAIL_REQUIRED');
    }

    const credential = EmailAuthProvider.credential(user.email, password);

    await reauthenticateWithCredential(user, credential);

    assertCurrentUser(user);

    await user.getIdToken(true);
  },
  async reauthenticateWithGoogle(): Promise<void> {
    const user = requireCurrentUser();

    await reauthenticateWithPopup(user, createGoogleProvider());

    assertCurrentUser(user);

    await user.getIdToken(true);
  },
  async linkGoogle(): Promise<void> {
    const user = requireCurrentUser();

    if (!user.email || !user.emailVerified) {
      throw new AuthClientError('EMAIL_NOT_VERIFIED');
    }

    const expectedEmail = user.email.trim().toLowerCase();

    const provider = createGoogleProvider();

    provider.setCustomParameters({
      prompt: 'select_account',
      login_hint: user.email,
    });

    await linkWithPopup(user, provider);

    assertCurrentUser(user);

    await reload(user);

    assertCurrentUser(user);

    if (user.email.trim().toLowerCase() !== expectedEmail) {
      throw new AuthClientError('IDENTITY_CONFLICT');
    }

    await user.getIdToken(true);
  },
  async linkPassword(password: string): Promise<void> {
    const user = requireCurrentUser();

    if (!user.email || !user.emailVerified) {
      throw new AuthClientError('EMAIL_NOT_VERIFIED');
    }

    const credential = EmailAuthProvider.credential(user.email, password);

    await linkWithCredential(user, credential);

    assertCurrentUser(user);

    await user.getIdToken(true);
  },
  async logout(): Promise<void> {
    await signOut(firebaseAuth);
  },
};
