"use client";

import React, { useMemo, type ReactNode } from 'react';
import { FirebaseProvider } from '@/firebase/provider';
import { initializeFirebase } from '@/firebase';
import { FirebaseErrorListener } from '@/components/FirebaseErrorListener';

interface FirebaseClientProviderProps {
  children: ReactNode;
}

/**
 * @fileOverview Resilient Firebase Client Entry Point.
 * Standardizes initialization to resolve mobile chunk errors.
 */
export function FirebaseClientProvider({ children }: FirebaseClientProviderProps) {
  // Use useMemo for idempotent initialization. 
  // In development (Turbopack), this is safer than a direct module-level init.
  const firebaseServices = useMemo(() => {
    try {
      return initializeFirebase();
    } catch (e) {
      console.error("Ecosystem Init Failure:", e);
      return {
        firebaseApp: null,
        auth: null,
        firestore: null,
        storage: null,
        database: null,
      } as any;
    }
  }, []);

  return (
    <FirebaseProvider
      firebaseApp={firebaseServices.firebaseApp}
      auth={firebaseServices.auth}
      firestore={firebaseServices.firestore}
      storage={firebaseServices.storage}
      database={firebaseServices.database}
    >
      <FirebaseErrorListener />
      {children}
    </FirebaseProvider>
  );
}
