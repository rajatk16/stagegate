import type { DependencyStatus } from './dependencyStatus.type';

export interface FirebaseHealthResult {
  firestore: DependencyStatus;
  auth: DependencyStatus;
  healthy: boolean;
  checkedAt: number;
}
