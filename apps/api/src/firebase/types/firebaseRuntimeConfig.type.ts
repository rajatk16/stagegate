import type { FirebaseCloudConfig } from './firebaseCloudConfig.type';
import type { FirebaseEmulatorConfig } from './firebaseEmulatorConfig.type';

export type FirebaseRunTimeConfig = FirebaseEmulatorConfig | FirebaseCloudConfig;
