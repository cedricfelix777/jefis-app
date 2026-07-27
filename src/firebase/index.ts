'use client';

import { initializeApp, getApps, getApp, type FirebaseApp } from 'firebase/app';
import { getAuth, type Auth } from 'firebase/auth';
import { 
  initializeFirestore,
  persistentLocalCache,
  persistentMultipleTabManager,
  setLogLevel,
  type Firestore,
  enableNetwork,
} from 'firebase/firestore';
import { getStorage, type FirebaseStorage } from 'firebase/storage';
import { getDatabase, type Database } from 'firebase/database';
import { firebaseConfig } from './config';

/**
 * @fileOverview Jefis Core Firebase Node.
 * Hardened with Persistent Local Cache (IndexedDB) and Reconnection Backoff.
 * Optimized for resilience with experimentalAutoDetectLongPolling enabled.
 */

// 1. Initialize App with Singleton Guard for Next.js HMR
const app: FirebaseApp = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();

/**
 * 2. Configure Firestore with Resilience Node
 * This fixes: "Could not reach Cloud Firestore backend" and connection timeouts.
 * experimentalAutoDetectLongPolling: Forces Firestore to fallback to long-polling if WebSockets fail.
 */
const db: Firestore = initializeFirestore(app, {
  localCache: persistentLocalCache({ 
      tabManager: persistentMultipleTabManager() 
  }),
  experimentalAutoDetectLongPolling: true,
});

setLogLevel('error');

const auth: Auth = getAuth(app);
const storage: FirebaseStorage = getStorage(app);
const database: Database = getDatabase(app);

export function initializeFirebase() {
  return {
    firebaseApp: app,
    auth,
    firestore: db,
    storage,
    database
  };
}

export {
  app,
  auth,
  db as firestore,
  storage,
  database
};

export * from './provider';
export * from './client-provider';
export * from './firestore/use-collection';
export * from './firestore/use-doc';
export * from './non-blocking-updates';
export * from './non-blocking-login';
export * from './errors';
export * from './error-emitter';
