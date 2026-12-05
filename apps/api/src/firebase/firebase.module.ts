import { Module } from '@nestjs/common';

import { AppConfigModule } from '../config';

import { FirebaseConfig } from './config';
import { FIREBASE_APP, FIREBASE_AUTH, FIRESTORE } from './constants';
import {
  firebaseAppProvider,
  firebaseAuthProvider,
  firebaseServiceProvider,
  firestoreProvider,
} from './providers';
import { FirebaseService, FirebaseHealthService } from './services';

@Module({
  imports: [AppConfigModule],
  providers: [
    FirebaseConfig,
    firebaseServiceProvider,
    firebaseAppProvider,
    firestoreProvider,
    firebaseAuthProvider,
    FirebaseHealthService,
  ],
  exports: [FirebaseService, FirebaseHealthService, FIREBASE_APP, FIRESTORE, FIREBASE_AUTH],
})
export class FirebaseModule {}
