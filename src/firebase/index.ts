'use client';

import { firebaseConfig } from '@/firebase/config';
import { initializeApp, getApps, getApp, FirebaseApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore, initializeFirestore } from 'firebase/firestore'
import { getStorage } from 'firebase/storage';
import { getDatabase } from 'firebase/database';

/**
 * @fileOverview Standardized Firebase Initialization.
 * Using experimentalForceLongPolling to ensure connectivity in restrictive cloud environments.
 */

export function initializeFirebase() {
  if (!getApps().length) {
    let firebaseApp;
    try {
      firebaseApp = initializeApp();
    } catch (e) {
      firebaseApp = initializeApp(firebaseConfig);
    }

    // CRITICAL FIX: experimentalForceLongPolling and experimentalAutoDetectLongPolling 
    // cannot be used together. ForceLongPolling is safer for Studio connectivity.
    initializeFirestore(firebaseApp, {
      experimentalForceLongPolling: true,
    });

    return getSdks(firebaseApp);
  }

  return getSdks(getApp());
}

export function getSdks(firebaseApp: FirebaseApp) {
  const config = firebaseApp.options;
  if (!config.databaseURL) {
    config.databaseURL = `https://${config.projectId}-default-rtdb.firebaseio.com`;
  }

  return {
    firebaseApp,
    auth: getAuth(firebaseApp),
    firestore: getFirestore(firebaseApp),
    storage: getStorage(firebaseApp),
    database: getDatabase(firebaseApp),
  };
}

export * from './provider';
export * from './client-provider';
export * from './firestore/use-collection';
export * from './firestore/use-doc';
export * from './non-blocking-updates';
export * from './non-blocking-login';
export * from './errors';
export * from './error-emitter';