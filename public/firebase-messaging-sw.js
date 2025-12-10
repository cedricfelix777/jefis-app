
// This file needs to be in the public directory
import { initializeApp } from 'firebase/app';
import { getMessaging, onBackgroundMessage } from 'firebase/messaging/sw';

// Your web app's Firebase configuration
const firebaseConfig = {
  "projectId": "studio-8835912465-6ce44",
  "appId": "1:799496719866:web:1027b95bff85e677bc2843",
  "apiKey": "AIzaSyA1E9AMiqnpF02szWyLjT8ENo83Gr8Sr_U",
  "authDomain": "studio-8835912465-6ce44.firebaseapp.com",
  "measurementId": "",
  "messagingSenderId": "799496719866"
};

const app = initializeApp(firebaseConfig);
const messaging = getMessaging(app);

onBackgroundMessage(messaging, (payload) => {
  console.log('[firebase-messaging-sw.js] Received background message ', payload);

  if (!payload.notification) {
    return;
  }

  const notificationTitle = payload.notification.title || 'New Message';
  const notificationOptions = {
    body: payload.notification.body || '',
    icon: payload.notification.icon || '/icon-192x192.png',
  };

  self.registration.showNotification(notificationTitle, notificationOptions);
});
