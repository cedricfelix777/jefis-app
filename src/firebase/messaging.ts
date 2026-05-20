'use client';

import { getMessaging, getToken, onMessage } from 'firebase/messaging';
import { initializeFirebase } from '@/firebase';
import { updateDocumentNonBlocking } from './non-blocking-updates';
import { doc } from 'firebase/firestore';

const VAPID_KEY = process.env.NEXT_PUBLIC_VAPID_KEY;

/**
 * Handles notification permissions and FCM registration.
 * Saves the resulting token to the user's Firestore document for personalization.
 */
export async function requestNotificationPermission() {
  if (typeof window === 'undefined' || !('Notification' in window)) return;

  const { auth } = initializeFirebase();
  const user = auth.currentUser;

  if (!user) return;

  try {
    const permission = await Notification.requestPermission();
    if (permission === 'granted') {
      await setupFCM();
    }
  } catch (error) {
    console.error("FCM Permission Error:", error);
  }
}

export async function setupFCM() {
  const { firebaseApp, firestore, auth } = initializeFirebase();
  const user = auth.currentUser;

  if (!user || !VAPID_KEY) return;

  try {
    const messaging = getMessaging(firebaseApp);
    
    // Force token refresh on major session changes
    const fcmToken = await getToken(messaging, { 
      vapidKey: VAPID_KEY,
    });
    
    if (fcmToken) {
      const userDocRef = doc(firestore, 'users', user.uid);
      updateDocumentNonBlocking(userDocRef, { 
        fcmToken: fcmToken,
        lastFCMUpdate: serverTimestamp(),
        notificationPreferences: {
          enabled: true,
          personalized: true
        }
      });
      
      onMessage(messaging, (payload) => {
        console.log('Ecosystem Broadcast Received:', payload);
        // Dispatch custom event for global toast handlers
        const event = new CustomEvent('jefis-notification', { detail: payload });
        window.dispatchEvent(event);
      });
    }
  } catch (err) {
    console.error('FCM Registration Error:', err);
  }
}

import { serverTimestamp } from 'firebase/firestore';
