'use client';

import { firebaseConfig } from '@/firebase/config';
import { initializeApp, getApps, getApp, FirebaseApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { 
  getFirestore, 
  enableIndexedDbPersistence,
  setLogLevel,
  Firestore
} from 'firebase/firestore';
import { getStorage } from 'firebase/storage';
import { getDatabase } from 'firebase/database';

/**
 * @fileOverview Hardened Firebase Initialization.
 * Implements offline persistence properly with resilient error handling.
 * Operates in memory-only mode if IndexedDB is restricted or multiple tabs are active.
 */

export function initializeFirebase() {
  const isBrowser = typeof window !== 'undefined';
  
  // Set Log Level globally to prevent internal warnings from triggering Next.js error overlays.
  if (isBrowser) {
    setLogLevel('silent');
  }

  if (!getApps().length) {
    const firebaseApp = initializeApp(firebaseConfig);
    const firestore = getFirestore(firebaseApp);

    // Enable persistence safely on the browser
    if (isBrowser) {
      enableIndexedDbPersistence(firestore).catch((err) => {
        if (err.code === 'failed-precondition') {
          // Multiple tabs open, persistence can only be enabled in one tab at a time.
          console.warn('Multiple tabs open - persistence disabled for this node.');
        } else if (err.code === 'unimplemented') {
          // The current browser doesn't support all of the features required to enable persistence.
          console.warn('Browser does not support persistence node.');
        }
      });
    }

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
