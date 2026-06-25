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
import { initializeAppCheck, ReCaptchaV3Provider, type AppCheck } from 'firebase/app-check';
import { firebaseConfig } from './config';

/**
 * @fileOverview Jefis Core Firebase Node.
 * Hardened with Persistent Local Cache, RTDB, and App Check protection.
 */

// 1. Initialize App Singleton
const app: FirebaseApp = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();

// 2. Initialize Firestore with Persistent Cache Node
let db: Firestore;
try {
  db = getFirestore(app);
} catch (e) {
  db = initializeFirestore(app, {
    localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() })
  });
}

// 3. Initialize App Check (Stub for Browser Context)
let appCheck: AppCheck | null = null;
if (typeof window !== 'undefined' && process.env.NEXT_PUBLIC_APP_CHECK_KEY) {
    try {
        appCheck = initializeAppCheck(app, {
            provider: new ReCaptchaV3Provider(process.env.NEXT_PUBLIC_APP_CHECK_KEY),
            isTokenAutoRefreshEnabled: true
        });
    } catch (e) {
        console.warn("App Check initialization failed:", e);
    }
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
    database,
    appCheck
  };
}

export {
  app,
  auth,
  db,
  db as firestore,
  storage,
  database,
  appCheck
};

export type {
  FirebaseApp,
  Firestore,
  Auth,
  FirebaseStorage,
  Database,
  AppCheck
};

export * from './provider';
export * from './client-provider';
export * from './firestore/use-collection';
export * from './firestore/use-doc';
export * from './non-blocking-updates';
export * from './non-blocking-login';
export * from './errors';
export * from './error-emitter';
