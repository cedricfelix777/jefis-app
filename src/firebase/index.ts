'use client';

import { firebaseConfig } from '@/firebase/config';
import { initializeApp, getApps, getApp, FirebaseApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { 
  getFirestore, 
  initializeFirestore, 
  persistentLocalCache, 
  persistentMultipleTabManager, 
  setLogLevel,
  Firestore
} from 'firebase/firestore';
import { getStorage } from 'firebase/storage';
import { getDatabase } from 'firebase/database';

/**
 * @fileOverview Optimized Firebase Initialization.
 * Enables persistence and multi-tab sync for high-performance offline support.
 * Hardened to prevent server-side execution of browser-only persistence APIs.
 */

export function initializeFirebase() {
  const isBrowser = typeof window !== 'undefined';
  
  if (!getApps().length) {
    let firebaseApp;
    try {
      firebaseApp = initializeApp();
    } catch (e) {
      firebaseApp = initializeApp(firebaseConfig);
    }

    let firestore: Firestore;
    
    if (isBrowser) {
      // High-Fidelity Performance: Enable persistent local cache ONLY on client
      firestore = initializeFirestore(firebaseApp, {
        localCache: persistentLocalCache({
          tabManager: persistentMultipleTabManager()
        })
      });
    } else {
      // Standard initialization for server-side execution (SSR)
      firestore = getFirestore(firebaseApp);
    }

    // Set Log Level to 'error' to silence connectivity warnings that bubble up in unhandled error overlays
    setLogLevel('error');

    return getSdks(firebaseApp, firestore);
  }

  const app = getApp();
  return getSdks(app, getFirestore(app));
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
