/* eslint-disable @typescript-eslint/no-unsafe-member-access */
import { getApps, initializeApp } from 'firebase/app';
import {
  browserLocalPersistence,
  browserPopupRedirectResolver,
  connectAuthEmulator,
  indexedDBLocalPersistence,
  initializeAuth,
  inMemoryPersistence,
  type Auth,
} from 'firebase/auth';

import { firebaseConfig, firebaseRuntimeConfig } from './firebase.config';

const APP_NAME = 'stagegate-web';

const existingApp = getApps().find((app) => app.name === APP_NAME);

export const firebaseApp = existingApp ?? initializeApp(firebaseConfig, APP_NAME);

interface FirebaseClientRuntime {
  auth: Auth;
}

interface FirebaseHotData {
  firebaseRuntime?: FirebaseClientRuntime;
}

const getFirebaseHotData = (): FirebaseHotData | undefined =>
  import.meta.hot?.data as FirebaseHotData | undefined;

const hotRuntime = getFirebaseHotData()?.firebaseRuntime;

const initializeFirebaseAuthentication = (): Auth => {
  const auth = initializeAuth(firebaseApp, {
    persistence: [indexedDBLocalPersistence, browserLocalPersistence, inMemoryPersistence],
    popupRedirectResolver: browserPopupRedirectResolver,
  });

  if (firebaseRuntimeConfig.useEmulator) {
    connectAuthEmulator(auth, firebaseRuntimeConfig.authEmulatorUrl, {
      disableWarnings: false,
    });
  }

  return auth;
};

export const firebaseAuth = hotRuntime?.auth ?? initializeFirebaseAuthentication();

if (import.meta.hot) {
  const hotData = getFirebaseHotData();

  if (hotData) {
    hotData.firebaseRuntime = {
      auth: firebaseAuth,
    } satisfies FirebaseClientRuntime;
  }
}

if (import.meta.hot) {
  import.meta.hot.accept();

  import.meta.hot.dispose((data) => {
    data.firebaseRuntime = {
      auth: firebaseAuth,
    };
  });
}
