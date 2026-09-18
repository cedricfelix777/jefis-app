import { createContext, useContext, ReactNode } from 'react';
import { User } from 'firebase/auth';
import { Firestore } from 'firebase/firestore';
import { Database } from 'firebase/database';
import { FirebaseApp } from 'firebase/app';

// Define explicit shape for the context state
export interface FirebaseServicesAndUser {
  user: User | null;
  firestore: Firestore | null;
  database: Database | null;
  firebaseApp: FirebaseApp | null;
  loading: boolean;
}

// Create context with default null value
const FirebaseContext = createContext<FirebaseServicesAndUser | null>(null);

// Custom hook with runtime validation
export const useFirebase = (): FirebaseServicesAndUser => {
  const context = useContext(FirebaseContext);
  if (!context) {
    throw new Error('useFirebase must be used within a FirebaseProvider');
  }
  return context;
};
