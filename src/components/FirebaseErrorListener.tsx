'use client';

import { useState, useEffect } from 'react';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';

/**
 * @fileOverview Global Ecosystem Error Listener.
 * Intercepts Firestore errors to prevent unhandled runtime exceptions.
 * Silences transient connectivity noise to prevent Next.js error overlays.
 */
export function FirebaseErrorListener() {
  const [error, setError] = useState<any>(null);

  useEffect(() => {
    const handlePermissionError = (error: FirestorePermissionError) => {
      console.warn("Caught Firestore Permission Error (silenced for development):", error);
      setError(error);
    };

    const handleGlobalError = (event: ErrorEvent) => {
      // Intercept Firebase-specific connectivity strings to prevent Next.js overlay.
      // This catches errors logged via console.error or bubbling up to the window.
      const msg = event.message || '';
      if (
        msg.includes('Could not reach Cloud Firestore backend') || 
        msg.includes('code=unavailable') ||
        msg.includes('@firebase/firestore')
      ) {
        console.warn("Ecosystem Connectivity Signal Weak: Operating in Offline Mode. 🌿");
        event.preventDefault();
        event.stopPropagation();
      }
    };

    const handlePromiseError = (event: PromiseRejectionEvent) => {
        const reason = event.reason?.message || '';
        if (
          reason.includes('Could not reach Cloud Firestore backend') ||
          reason.includes('code=unavailable') ||
          reason.includes('@firebase/firestore')
        ) {
            console.warn("Ecosystem Connectivity Re-sync pending... 🌿");
            event.preventDefault();
            event.stopPropagation();
        }
    };

    errorEmitter.on('permission-error', handlePermissionError);
    window.addEventListener('error', handleGlobalError, true);
    window.addEventListener('unhandledrejection', handlePromiseError, true);

    return () => {
      errorEmitter.off('permission-error', handlePermissionError);
      window.removeEventListener('error', handleGlobalError, true);
      window.removeEventListener('unhandledrejection', handlePromiseError, true);
    };
  }, []);

  return null;
}
