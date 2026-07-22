'use client';

import { initializeApp, getApps, getApp, type FirebaseApp } from 'firebase/app';
import { getAuth, type Auth } from 'firebase/auth';
import { 
  getFirestore, 
  initializeFirestore,
  persistentLocalCache,
  persistentMultipleTabManager,
  setLogLevel,
  type Firestore,
  enableNetwork,
  disableNetwork
} from 'firebase/firestore';
import { getStorage, type FirebaseStorage } from 'firebase/storage';
import { getDatabase, type Database } from 'firebase/database';
import { firebaseConfig } from './config';

/**
 * @fileOverview Jefis Core Firebase Node.
 * Hardened with Persistent Local Cache (IndexedDB) and Reconnection Backoff.
 * Optimized for Cloud Workstations with auto-detecting Long Polling.
 */

const app: FirebaseApp = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();

let db: Firestore;
try {
  // Resilience Node: Enable persistent local cache with multi-tab management.
  // experimentalAutoDetectLongPolling: Forces Firestore to fallback to long-polling if WebSockets fail.
  db = initializeFirestore(app, {
    localCache: persistentLocalCache({ 
        tabManager: persistentMultipleTabManager() 
    }),
    experimentalAutoDetectLongPolling: true,
  });
} catch (e) {
  db = getFirestore(app);
}

/**
 * Global Connection Backoff Strategy.
 * Ensures the network node reconnects gracefully after a drop.
 */
export async function resilientConnect(firestore: Firestore, retryCount = 0) {
    const MAX_RETRIES = 3;
    const START_DELAY = 1000;
    const MAX_DELAY = 5000;

    try {
        await enableNetwork(firestore);
    } catch (err) {
        if (retryCount < MAX_RETRIES) {
            const delay = Math.min(START_DELAY * Math.pow(2, retryCount), MAX_DELAY);
            await new Promise(resolve => setTimeout(resolve, delay));
            return resilientConnect(firestore, retryCount + 1);
        }
    }
}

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
