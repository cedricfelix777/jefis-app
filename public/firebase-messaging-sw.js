/**
 * @fileOverview Firebase Cloud Messaging Service Worker.
 * Handles background notifications for the Jefis ecosystem.
 */

importScripts('https://www.gstatic.com/firebasejs/10.9.0/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/10.9.0/firebase-messaging-compat.js');

// These values are public and safe to include in the service worker
firebase.initializeApp({
  apiKey: "AIzaSyA1E9AMiqnpF02szWyLjT8ENo83Gr8Sr_U",
  authDomain: "studio-8835912465-6ce44.firebaseapp.com",
  projectId: "studio-8835912465-6ce44",
  storageBucket: "studio-8835912465-6ce44.appspot.com",
  messagingSenderId: "799496719866",
  appId: "1:799496719866:web:1027b95bff85e677bc2843",
});

const messaging = firebase.messaging();

// Handle background messages
messaging.onBackgroundMessage((payload) => {
  console.log('[firebase-messaging-sw.js] Received background message ', payload);
  
  const notificationTitle = payload.notification.title;
  const notificationOptions = {
    body: payload.notification.body,
    icon: payload.notification.icon || '/logo.png',
  };

  self.registration.showNotification(notificationTitle, notificationOptions);
});
