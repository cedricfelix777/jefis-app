"use client";

import React, { createContext, useContext, ReactNode, useMemo, useState, useEffect, DependencyList } from 'react';
import { FirebaseApp } from 'firebase/app';
import { Firestore } from 'firebase/firestore';
import { Auth, User, onAuthStateChanged } from 'firebase/auth';
import { FirebaseStorage } from 'firebase/storage';
import { Database } from 'firebase/database';

/**
 * @fileOverview Unified Firebase Context Provider.
 * Hardened for Next.js 15: Returns a reliable services object to ensure safe destructuring.
 * Standardized: Includes 'loading', 'isUserLoading', and 'userError' for ecosystem synchronization.
 */

export interface FirebaseServicesAndUser {
  user: User | null;
  firestore: Firestore | null;
  database: Database | null;
  firebaseApp: FirebaseApp | null;
  auth: Auth | null;
  storage: FirebaseStorage | null;
  loading: boolean;       
  isUserLoading: boolean; 
  userError: Error | null;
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

    const authTimer = setTimeout(() => {
      setUserAuthState((prev) => ({ ...prev, isUserLoading: false }));
    }, 2000);

    const unsubscribe = onAuthStateChanged(
      auth,
      (firebaseUser) => {
        clearTimeout(authTimer);
        setUserAuthState({ user: firebaseUser, isUserLoading: false, userError: null });
      },
      (error) => {
        clearTimeout(authTimer);
        console.warn("Firebase Auth Sync Failure:", error.message);
        setUserAuthState({ user: null, isUserLoading: false, userError: error });
      }
    );

    return () => {
      clearTimeout(authTimer);
      unsubscribe();
    };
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
  }), [firebaseApp, firestore, auth, storage, database, userAuthState.user, userAuthState.isUserLoading, userAuthState.userError]);

  return (
    <FirebaseContext.Provider value={contextValue}>
      {children}
    </FirebaseContext.Provider>
  );
};

/**
 * Access the ecosystem service nodes.
 * @returns Standardized FirebaseServicesAndUser object.
 */
export const useFirebase = (): FirebaseServicesAndUser => {
  const context = useContext(FirebaseContext);
  
  if (!context) {
    throw new Error("useFirebase must be used inside a <FirebaseProvider>.");
  }

  return context;
};

// Tactical service aliases
export const useAuth = (): Auth | null => useFirebase().auth;
export const useFirestore = (): Firestore | null => useFirebase().firestore;
export const useDatabase = (): Database | null => useFirebase().database;
export const useUser = () => {
  const { user, isUserLoading, userError } = useFirebase();
  return { user, isUserLoading, userError };
};

export function useMemoFirebase<T>(factory: () => T, deps: DependencyList): T {
  // eslint-disable-next-line react-hooks/exhaustive-deps
  return useMemo(factory, deps);
}