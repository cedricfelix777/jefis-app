'use client';

import React, { createContext, useContext, ReactNode, useMemo, useState, useEffect, DependencyList } from 'react';
import { FirebaseApp } from 'firebase/app';
import { Firestore } from 'firebase/firestore';
import { Auth, User, onAuthStateChanged } from 'firebase/auth';
import { FirebaseStorage } from 'firebase/storage';
import { Database } from 'firebase/database';

/**
 * @fileOverview Unified Firebase Context Provider.
 * Hardened for Next.js 15 with explicit loading states and resilient service mapping.
 */

export interface FirebaseServicesAndUser {
  user: User | null;
  firestore: Firestore | null;
  database: Database | null;
  firebaseApp: FirebaseApp | null;
  auth: Auth | null;
  storage: FirebaseStorage | null;
  loading: boolean;       // Alias for backward compatibility and user requirement
  isUserLoading: boolean; // Native loading state
  userError: Error | null;
  areServicesAvailable: boolean;
}

interface UserAuthState {
  user: User | null;
  isUserLoading: boolean;
  userError: Error | null;
}

export const FirebaseContext = createContext<FirebaseServicesAndUser | undefined>(undefined);

export interface FirebaseProviderProps {
  children: ReactNode;
  firebaseApp: FirebaseApp | null;
  firestore: Firestore | null;
  auth: Auth | null;
  storage: FirebaseStorage | null;
  database: Database | null;
}

export const FirebaseProvider: React.FC<FirebaseProviderProps> = ({
  children,
  firebaseApp,
  firestore,
  auth,
  storage,
  database,
}) => {
  const [userAuthState, setUserAuthState] = useState<UserAuthState>({
    user: null,
    isUserLoading: !!auth,
    userError: null,
  });

  useEffect(() => {
    if (!auth) {
      setUserAuthState({ 
        user: null, 
        isUserLoading: false, 
        userError: null 
      });
      return;
    }

    const unsubscribe = onAuthStateChanged(
      auth,
      (firebaseUser) => {
        setUserAuthState({ user: firebaseUser, isUserLoading: false, userError: null });
      },
      (error) => {
        console.warn("Firebase Auth Sync Failure:", error.message);
        setUserAuthState({ user: null, isUserLoading: false, userError: error });
      }
    );
    return () => unsubscribe();
  }, [auth]);

  const contextValue = useMemo(() => ({
      user: userAuthState.user,
      firestore,
      database,
      firebaseApp,
      auth,
      storage,
      loading: userAuthState.isUserLoading,
      isUserLoading: userAuthState.isUserLoading,
      userError: userAuthState.userError,
      areServicesAvailable: !!(firebaseApp && firestore && auth && storage && database),
  }), [firebaseApp, firestore, auth, storage, database, userAuthState.user, userAuthState.isUserLoading, userAuthState.userError]);

  return (
    <FirebaseContext.Provider value={contextValue}>
      {children}
    </FirebaseContext.Provider>
  );
};

export const useFirebase = (): FirebaseServicesAndUser => {
  const context = useContext(FirebaseContext);
  
  if (!context) {
    throw new Error("useFirebase must be used inside a <FirebaseProvider>. Ensure your absolute root layout anchors the service node.");
  }

  return context;
};

// Aliases for specific service nodes
export const useAuth = (): Auth | null => useFirebase().auth;
export const useFirestore = (): Firestore | null => useFirebase().firestore;
export const useFirebaseApp = (): FirebaseApp | null => useFirebase().firebaseApp;
export const useStorage = (): FirebaseStorage | null => useFirebase().storage;
export const useDatabase = (): Database | null => useFirebase().database;
export const useUser = () => {
    const { user, isUserLoading, userError } = useFirebase();
    return { user, isUserLoading, userError };
};

export function useMemoFirebase<T>(factory: () => T, deps: DependencyList): T {
  return useMemo(factory, deps);
}
