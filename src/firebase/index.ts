'use client';

import { firebaseConfig } from '@/firebase/config';
import { initializeApp, getApps, getApp, FirebaseApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { 
  getFirestore, 
  initializeFirestore,
  memoryLocalCache,
  setLogLevel,
  Firestore
} from 'firebase/firestore';
import { getStorage } from 'firebase/storage';
import { getDatabase } from 'firebase/database';

/**
 * @fileOverview Hardened Firebase Initialization.
 * Uses memoryLocalCache to resolve connectivity and state-sync errors.
 * This effectively disables IndexedDB persistence which often fails in restricted environments.
 */

export function initializeFirebase() {
  const isBrowser = typeof window !== 'undefined';
  
  // Set Log Level globally to prevent internal warnings from triggering Next.js error overlays.
  if (isBrowser) {
    setLogLevel('silent');
  }

  if (!getApps().length) {
    const firebaseApp = initializeApp(firebaseConfig);

    // Initialize Firestore with explicit memory-only cache for high stability
    const firestore = initializeFirestore(firebaseApp, {
      localCache: memoryLocalCache()
    });

    return getSdks(firebaseApp, firestore);
  }

  const app = getApp();
  const firestore = getFirestore(app);
  return getSdks(app, firestore);
}

export function getSdks(firebaseApp: FirebaseApp, firestore: Firestore) {
  const config = firebaseApp.options;
  if (!config.databaseURL) {
    config.databaseURL = `https://${config.projectId}-default-rtdb.firebaseio.com`;
  }

  return {
    firebaseApp,
    auth: getAuth(firebaseApp),
    firestore: firestore,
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
