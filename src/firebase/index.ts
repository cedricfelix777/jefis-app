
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
 * Initialized with environment variables and memoryLocalCache for high-performance sync.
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

// Initialize Firebase App
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();

// Initialize Firestore with High-Fidelity Caching
// We use a singleton check to prevent "already initialized" errors in Next.js dev mode
let db: Firestore;
try {
  // Attempt to initialize with custom cache options
  db = initializeFirestore(app, {
    localCache: memoryLocalCache()
  });
} catch (e: any) {
  // If already initialized (common in hot-reloads), retrieve existing instance
  db = getFirestore(app);
}

// Set global log level
setLogLevel('error');

// Get Ecosystem Services
const auth: Auth = getAuth(app);
const storage: FirebaseStorage = getStorage(app);
const database: Database = getDatabase(app);

// Log ecosystem metadata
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
