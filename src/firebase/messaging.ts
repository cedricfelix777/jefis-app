'use client';

import { getMessaging, getToken, onMessage } from 'firebase/messaging';
import { initializeFirebase } from '@/firebase';
import { updateDocumentNonBlocking } from './non-blocking-updates';
import { doc } from 'firebase/firestore';

const VAPID_KEY = process.env.NEXT_PUBLIC_VAPID_KEY;

/**
 * Handles notification permissions and FCM registration.
 * Saves the resulting token to the user's Firestore document.
 */
export async function requestNotificationPermission() {
  const { auth } = initializeFirebase();
  const user = auth.currentUser;

  if (!user) return;

  if (typeof window !== 'undefined' && 'Notification' in window) {
    try {
        const permission = await Notification.requestPermission();
        if (permission === 'granted') {
          console.log('Push permission granted.');
          await setupFCM();
        }
    } catch (error) {
        console.error("FCM Permission Error:", error);
    }
  }
}

export async function setupFCM() {
  const { firebaseApp, firestore, auth } = initializeFirebase();
  const user = auth.currentUser;

  if (!user || !VAPID_KEY) return;

  try {
    const messaging = getMessaging(firebaseApp);
    const fcmToken = await getToken(messaging, { vapidKey: VAPID_KEY });
    
    if (fcmToken) {
      const userDocRef = doc(firestore, 'users', user.uid);
      updateDocumentNonBlocking(userDocRef, { 
        fcmToken: fcmToken,
        lastFCMUpdate: new Date()
      });
      
      onMessage(messaging, (payload) => {
        console.log('Broadcast Received:', payload);
        // Toast notifications can be handled here if globally integrated
      });
    }
  } catch (err) {
    console.error('FCM Registration Error:', err);
  }
}
