import type { FirebaseBaseConfig } from './firebaseConfig.type';

export interface FirebaseEmulatorConfig extends FirebaseBaseConfig {
  mode: 'emulator';
  firestoreHost: string;
  authHost: string;
}
