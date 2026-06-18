'use client';

import { initializeApp, getApps, getApp, type FirebaseApp, SDK_VERSION } from 'firebase/app';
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
import { logFirebaseInfo } from './version';

/**
 * @fileOverview Jefis Core Firebase Node.
 * Hardened singleton pattern to prevent "already initialized" errors in Next.js.
 */

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
  databaseURL: process.env.NEXT_PUBLIC_FIREBASE_DATABASE_URL,
};

// 1. Initialize App Singleton
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();

// 2. Initialize Firestore Singleton with Fallback
let db: Firestore;
try {
  // Check if we already have a firestore instance
  db = getFirestore(app);
} catch (e) {
  // If not, initialize with specific ecosystem cache settings
  db = initializeFirestore(app, {
    localCache: memoryLocalCache()
  });
}

// Set global log level to prevent console noise
setLogLevel('error');

const auth: Auth = getAuth(app);
const storage: FirebaseStorage = getStorage(app);
const database: Database = getDatabase(app);

logFirebaseInfo();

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
  database,
  SDK_VERSION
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
