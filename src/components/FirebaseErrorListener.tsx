'use client';

import { useState, useEffect } from 'react';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';

/**
 * @fileOverview Global Ecosystem Error Listener.
 * Intercepts Firestore errors to prevent unhandled runtime exceptions.
 * Silences transient connectivity noise during development.
 */
export function FirebaseErrorListener() {
  const [error, setError] = useState<any>(null);

  useEffect(() => {
    const handlePermissionError = (error: FirestorePermissionError) => {
      console.warn("Caught Firestore Permission Error (silenced for development):", error);
      setError(error);
    };

    const handleGlobalError = (event: ErrorEvent) => {
      // Intercept Firebase-specific connectivity strings to prevent Next.js overlay
      if (event.message?.includes('Could not reach Cloud Firestore backend') || 
          event.message?.includes('code=unavailable')) {
        console.warn("Ecosystem Connectivity Signal Weak: Operating in Offline Mode. 🌿");
        event.preventDefault();
        event.stopPropagation();
      }
    };

    const handlePromiseError = (event: PromiseRejectionEvent) => {
        if (event.reason?.message?.includes('Could not reach Cloud Firestore backend')) {
            console.warn("Ecosystem Connectivity Re-sync pending... 🌿");
            event.preventDefault();
        }
    };

    errorEmitter.on('permission-error', handlePermissionError);
    window.addEventListener('error', handleGlobalError, true);
    window.addEventListener('unhandledrejection', handlePromiseError);

    return () => {
      errorEmitter.off('permission-error', handlePermissionError);
      window.removeEventListener('error', handleGlobalError, true);
      window.removeEventListener('unhandledrejection', handlePromiseError);
    };
  }, []);

  return null;
}
