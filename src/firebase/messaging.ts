
'use client';
import { getMessaging, getToken, onMessage } from 'firebase/messaging';
import { initializeFirebase } from '@/firebase';
import { updateDocumentNonBlocking } from './non-blocking-updates';
import { doc } from 'firebase/firestore';

const VAPID_KEY = process.env.NEXT_PUBLIC_VAPID_KEY;

export async function requestNotificationPermission() {
  const { auth } = initializeFirebase();
  const user = auth.currentUser;

  if (!user) {
    console.log("No user is signed in to request notification permission.");
    return;
  }

  if (typeof window !== 'undefined' && 'Notification' in window) {
    try {
        const permission = await Notification.requestPermission();
        if (permission === 'granted') {
          console.log('Notification permission granted.');
          await setupFCM();
        } else {
          console.log('Unable to get permission to notify.');
        }
    } catch (error) {
        console.error("Error requesting notification permission:", error);
    }
  }
}

export async function setupFCM() {
  const { firebaseApp, firestore, auth } = initializeFirebase();
  const user = auth.currentUser;

  if (!user || !VAPID_KEY) {
      console.error("FCM setup failed: User not logged in or VAPID key is missing.");
      return;
  }

  try {
    const messaging = getMessaging(firebaseApp);
    const fcmToken = await getToken(messaging, { vapidKey: VAPID_KEY });
    
    if (fcmToken) {
      console.log('FCM Token:', fcmToken);
      // Save the token to Firestore for this user
      const userDocRef = doc(firestore, 'users', user.uid);
      updateDocumentNonBlocking(userDocRef, { fcmToken: fcmToken });
      
      // Listen for foreground messages
      onMessage(messaging, (payload) => {
        console.log('Message received. ', payload);
        // You can show a toast or in-app notification here
        // For example:
        // toast({ title: payload.notification?.title, description: payload.notification?.body });
      });

    } else {
      console.log('No registration token available. Request permission to generate one.');
    }
  } catch (err) {
    console.error('An error occurred while retrieving token. ', err);
  }
}
