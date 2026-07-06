'use client';

import { initializeApp, getApps, getApp, type FirebaseApp } from 'firebase/app';
import { getAuth, type Auth } from 'firebase/auth';
import { 
  getFirestore, 
  initializeFirestore,
  persistentLocalCache,
  persistentMultipleTabManager,
  setLogLevel,
  type Firestore
} from 'firebase/firestore';
import { getStorage, type FirebaseStorage } from 'firebase/storage';
import { getDatabase, type Database } from 'firebase/database';
import { firebaseConfig } from './config';

/**
 * @fileOverview Jefis Core Firebase Node.
 * Hardened with Persistent Local Cache, RTDB, and Long-Polling Auto-Detection.
 * Addressing Firestore backend reachability issues via experimentalAutoDetectLongPolling.
 */

// 1. Initialize App Singleton
const app: FirebaseApp = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();

// 2. Initialize Firestore with Resilience Settings
let db: Firestore;
try {
  // Use initializeFirestore to apply specific settings (Long-Polling & Persistence)
  db = initializeFirestore(app, {
    localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }),
    // High-Fidelity Resilience: Automatically switch to long-polling if WebSockets are blocked.
    // This resolves the "@firebase/firestore: Backend didn't respond within 10 seconds" error.
    experimentalAutoDetectLongPolling: true,
  });
} catch (e) {
  // Catch "already initialized" error and retrieve the existing instance
  db = getFirestore(app);
}

// Set global log level to prevent console noise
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
  db,
  db as firestore,
  storage,
  database
};

export type {
  FirebaseApp,
  Firestore,
  Auth,
  FirebaseStorage,
  Database
};

export * from './provider';
export * from './client-provider';
export * from './firestore/use-collection';
export * from './firestore/use-doc';
export * from './non-blocking-updates';
export * from './non-blocking-login';
export * from './errors';
export * from './error-emitter';
