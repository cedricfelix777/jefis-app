'use client';

import { initializeApp, getApps, getApp, type FirebaseApp } from 'firebase/app';
import { getAuth, type Auth } from 'firebase/auth';
import { 
  getFirestore, 
  initializeFirestore,
  memoryLocalCache,
  setLogLevel,
  type Firestore
} from 'firebase/firestore';
import { getStorage, type FirebaseStorage } from 'firebase/storage';
import { getDatabase, type Database } from 'firebase/database';
import { firebaseConfig } from './config';

/**
 * @fileOverview Jefis Core Firebase Node.
 * Hardened singleton pattern to prevent "already initialized" errors in Next.js.
 */

// 1. Initialize App Singleton
const app: FirebaseApp = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();

// 2. Initialize Firestore Singleton with Fallback
// We check if an instance already exists to avoid the 'failed-precondition' error
let db: Firestore;
const apps = getApps();
if (apps.length > 0) {
  try {
    // Attempt to return the already initialized instance to prevent different options conflict
    db = getFirestore(app);
  } catch (e) {
    // If retrieval fails, initialize with specific ecosystem cache settings
    db = initializeFirestore(app, {
      localCache: memoryLocalCache()
    });
  }
} else {
  db = initializeFirestore(app, {
    localCache: memoryLocalCache()
  });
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