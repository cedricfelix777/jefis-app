
'use client';

import { useEffect } from 'react';
import { setupFCM } from '@/firebase/messaging';
import { useUser } from '@/firebase';

export function ServiceWorkerRegistrar() {
  const { user } = useUser();

  useEffect(() => {
    if (typeof window !== 'undefined' && 'serviceWorker' in navigator) {
      navigator.serviceWorker.register('/firebase-messaging-sw.js')
        .then(registration => {
          console.log('Service Worker registered with scope:', registration.scope);
          // If a user is already logged in, set up FCM
          if (user && Notification.permission === 'granted') {
            setupFCM();
          }
        }).catch(err => {
          console.log('Service Worker registration failed:', err);
        });
    }
  }, [user]); // Rerun when user logs in

  return null; // This component doesn't render anything
}
