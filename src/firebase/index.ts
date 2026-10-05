'use client';

import { initializeApp, getApps, getApp, type FirebaseApp } from 'firebase/app';
import { getAuth, type Auth } from 'firebase/auth';
import { 
  initializeFirestore,
  persistentLocalCache,
  persistentMultipleTabManager,
  getFirestore,
  setLogLevel,
  type Firestore,
} from 'firebase/firestore';
import { getStorage, type FirebaseStorage } from 'firebase/storage';
import { getDatabase, type Database } from 'firebase/database';
import { getAnalytics, isSupported } from "firebase/analytics";
import { firebaseConfig } from './config';

/**
 * @fileOverview Jefis Core Firebase Node.
 * Hardened: Implements robust persistent cache with safe hardware fallback.
 * Protocol: Uses IndexedDB with multiple tab support for $0 read costs on cached nodes.
 * Fallback: Reverts to standard getFirestore if persistent cache is restricted (e.g. Private mode/WebViews).
 */

const app: FirebaseApp = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();

let db: Firestore;

try {
  // 1. Establish high-performance persistent cache node
  db = initializeFirestore(app, {
    localCache: persistentLocalCache({ 
      tabManager: persistentMultipleTabManager() 
    }),
  });
} catch (e) {
  // 2. Hardware Recovery Node: Fallback if IndexedDB is locked or restricted
  console.warn("Jefis Sync: Persistent cache initialization failed. Falling back to default pulse.", e);
  db = getFirestore(app);
}

setLogLevel('error');

const auth: Auth = getAuth(app);
const storage: FirebaseStorage = getStorage(app);
const database: Database = getDatabase(app);

// Initialize Analytics safely on the client side
if (typeof window !== "undefined") {
  isSupported().then((supported) => {
    if (supported) getAnalytics(app);
  });
}

/**
 * High-fidelity sync wrapper for ecosystem services.
 */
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
