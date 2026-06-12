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
 * Hardened with silence protocols for connectivity noise.
 */

export function initializeFirebase() {
  const isBrowser = typeof window !== 'undefined';
  
  // Set Log Level globally at the earliest possible point.
  // We use 'silent' to prevent internal connectivity warnings from triggering Next.js error overlays.
  if (isBrowser) {
    setLogLevel('silent');
  }

  if (!getApps().length) {
    let firebaseApp;
    try {
      firebaseApp = initializeApp(firebaseConfig);
    } catch (e) {
      firebaseApp = initializeApp(firebaseConfig);
    }

    let firestore: Firestore;
    
    if (isBrowser) {
      try {
        // Attempt high-fidelity persistence with multi-tab support
        firestore = initializeFirestore(firebaseApp, {
          localCache: persistentLocalCache({
            tabManager: persistentMultipleTabManager()
          })
        });
      } catch (err) {
        console.warn("Firestore Persistence Node failed, falling back to memory:", err);
        firestore = getFirestore(firebaseApp);
      }
    } else {
      firestore = getFirestore(firebaseApp);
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
