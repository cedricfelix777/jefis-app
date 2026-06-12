'use client';

import { firebaseConfig } from '@/firebase/config';
import { initializeApp, getApps, getApp, FirebaseApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { 
  getFirestore, 
  enableIndexedDbPersistence,
  setLogLevel,
  Firestore,
  doc,
  onSnapshot
} from 'firebase/firestore';
import { getStorage } from 'firebase/storage';
import { getDatabase } from 'firebase/database';

/**
 * @fileOverview Hardened Firebase Initialization.
 * Implements a singleton pattern for services and connection health monitoring.
 */

let dbInstance: Firestore | null = null;

export function initializeFirebase() {
  const isBrowser = typeof window !== 'undefined';
  
  if (isBrowser) {
    setLogLevel('silent');
  }

  if (!getApps().length) {
    const firebaseApp = initializeApp(firebaseConfig);
    const firestore = getFirestore(firebaseApp);

    if (isBrowser) {
      // 1. Enable Persistence
      enableIndexedDbPersistence(firestore).catch((err) => {
        if (err.code === 'failed-precondition') {
          console.warn('Multiple tabs open - persistence disabled for this node.');
        } else if (err.code === 'unimplemented') {
          console.warn('Browser does not support persistence node.');
        }
      });

      // 2. Connection Health Listener
      // We use modular syntax to monitor the ecosystem signal status
      try {
        onSnapshot(doc(firestore, '_system_', 'health'), 
          () => console.log('✓ Jefis Signal: Firestore Connected'),
          (err) => console.error('✗ Jefis Signal: Firestore Error', err.code)
        );
      } catch (e) {
        // Fail silently to prevent init-blocking
      }
    }

    dbInstance = firestore;
    return getSdks(firebaseApp, firestore);
  }

  const app = getApp();
  const firestore = getFirestore(app);
  dbInstance = firestore;
  return getSdks(app, firestore);
}

/**
 * Singleton getter for the Firestore instance.
 */
export function getDB(): Firestore {
  if (!dbInstance) {
    const { firestore } = initializeFirebase();
    dbInstance = firestore;
  }
  return dbInstance;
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
