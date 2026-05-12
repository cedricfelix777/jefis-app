'use client';

import { useState, useEffect } from 'react';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';

/**
 * An invisible component that listens for globally emitted 'permission-error' events.
 * During development, we capture these errors but do not throw them to avoid 
 * crashing the application with the Next.js Unhandled Runtime Error overlay.
 */
export function FirebaseErrorListener() {
  const [error, setError] = useState<FirestorePermissionError | null>(null);

  useEffect(() => {
    const handleError = (error: FirestorePermissionError) => {
      console.warn("Caught Firestore Permission Error (silenced for development):", error);
      setError(error);
    };

    errorEmitter.on('permission-error', handleError);

    return () => {
      errorEmitter.off('permission-error', handleError);
    };
  }, []);

  // Throwing is disabled during development to prevent "White Screen of Death"
  // if (error) {
  //   throw error;
  // }

  return null;
}
