import z from 'zod';

const firebaseEnvironmentSchema = z.object({
  VITE_FIREBASE_API_KEY: z.string().min(1),
  VITE_FIREBASE_AUTH_DOMAIN: z.string().min(1),
  VITE_FIREBASE_PROJECT_ID: z.string().min(1),
  VITE_FIREBASE_APP_ID: z.string().min(1),
  VITE_FIREBASE_USE_EMULATOR: z.enum(['true', 'false']).default('true'),
  VITE_FIREBASE_AUTH_EMULATOR_URL: z.url().default('http://127.0.0.1:9099'),
  VITE_APP_ORIGIN: z.url(),
});

const env = firebaseEnvironmentSchema.parse(import.meta.env);

const useEmulator = env.VITE_FIREBASE_USE_EMULATOR === 'true';

const appOrigin = new URL(env.VITE_APP_ORIGIN);

if (
  appOrigin.pathname !== '/' ||
  appOrigin.search ||
  appOrigin.hash ||
  appOrigin.username ||
  appOrigin.password
) {
  throw new Error('VITE_APP_ORIGIN must contain only an origin');
}

if (useEmulator) {
  const emulatorUrl = new URL(env.VITE_FIREBASE_AUTH_EMULATOR_URL);

  if (
    import.meta.env.PROD ||
    !env.VITE_FIREBASE_PROJECT_ID.startsWith('demo-') ||
    emulatorUrl.protocol !== 'http:' ||
    !['localhost', '127.0.0.1'].includes(emulatorUrl.hostname) ||
    emulatorUrl.password ||
    emulatorUrl.username ||
    emulatorUrl.pathname !== '/' ||
    emulatorUrl.search ||
    emulatorUrl.hash
  ) {
    throw new Error('Unsafe Firebase emulator configuration.');
  }
}

if (import.meta.env.PROD && appOrigin.protocol !== 'https:') {
  throw new Error('Production application origin must use HTTPS.');
}

export const firebaseConfig = Object.freeze({
  apiKey: env.VITE_FIREBASE_API_KEY,
  authDomain: env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: env.VITE_FIREBASE_PROJECT_ID,
  appId: env.VITE_FIREBASE_APP_ID,
});

export const firebaseRuntimeConfig = Object.freeze({
  useEmulator,
  authEmulatorUrl: env.VITE_FIREBASE_AUTH_EMULATOR_URL,
  appOrigin: appOrigin.origin,
});
