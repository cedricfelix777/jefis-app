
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

// Firebase Config derived from Environment Nodes
const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
  databaseURL: process.env.NEXT_PUBLIC_FIREBASE_DATABASE_URL,
};

// Initialize Firebase Node
let app: FirebaseApp;
if (getApps().length === 0) {
  app = initializeApp(firebaseConfig);
} else {
  app = getApp();
}

// Initialize Firestore with Memory Caching Protocol
let db: Firestore;
try {
  db = getFirestore(app);
  
  // Enable memory caching (lighter than IndexedDB for high-speed retrieval)
  initializeFirestore(app, {
    localCache: memoryLocalCache()
  }).catch(() => {
    // Fallback if cache already initialized by another node
    db = getFirestore(app);
  });
  
  // Set log level to error for production-grade stability
  setLogLevel('error'); 
} catch (error) {
  console.warn('Firestore initialization fallback triggered:', error);
  db = getFirestore(app);
}

// Get Ecosystem Services
const auth: Auth = getAuth(app);
const storage: FirebaseStorage = getStorage(app);
const database: Database = getDatabase(app);

// Log ecosystem metadata
logFirebaseInfo();

/**
 * High-fidelity initialization wrapper for the Jefis Client Provider.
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
  db,
  db as firestore, // Alias for architectural compatibility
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

// Re-export Jefis Ecosystem hooks and utilities
export * from './provider';
export * from './client-provider';
export * from './firestore/use-collection';
export * from './firestore/use-doc';
export * from './non-blocking-updates';
export * from './non-blocking-login';
export * from './errors';
export * from './error-emitter';
