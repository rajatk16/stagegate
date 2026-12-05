import type { FirebaseBaseConfig } from './firebaseConfig.type';

export interface FirebaseCloudConfig extends FirebaseBaseConfig {
  mode: 'cloud';
}
