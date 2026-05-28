'use client';

import { useEffect } from 'react';
import { setupFCM } from '@/firebase/messaging';
import { useUser } from '@/firebase';

/**
 * @fileOverview Defered Service Worker Registration.
 * Prevents interference with initial chunk loading on mobile nodes.
 */
export function ServiceWorkerRegistrar() {
  const { user } = useUser();

  useEffect(() => {
    if (typeof window === 'undefined' || !('serviceWorker' in navigator)) return;

    // Wait until the main thread is idle or slightly after load
    const timer = setTimeout(() => {
      navigator.serviceWorker.register('/firebase-messaging-sw.js')
        .then(registration => {
          console.log('Service Worker archived with scope:', registration.scope);
          if (user && Notification.permission === 'granted') {
            setupFCM();
          }
        }).catch(err => {
          console.warn('Service Worker registration skipped:', err);
        });
    }, 2000); // 2 second delay to prioritize UI chunks

    return () => clearTimeout(timer);
  }, [user]);

  return null;
}
