importScripts('https://www.gstatic.com/firebasejs/10.7.1/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/10.7.1/firebase-messaging-compat.js');

firebase.initializeApp({
  "projectId": "studio-8835912465-6ce44",
  "appId": "1:799496719866:web:1027b95bff85e677bc2843",
  "apiKey": "AIzaSyA1E9AMiqnpF02szWyLjT8ENo83Gr8Sr_U",
  "messagingSenderId": "799496719866"
});

const messaging = firebase.messaging();

messaging.onBackgroundMessage((payload) => {
  console.log('[firebase-messaging-sw.js] Received background message ', payload);
  const notificationTitle = payload.notification.title;
  const notificationOptions = {
    body: payload.notification.body,
    icon: payload.notification.icon || '/logo.png',
    data: payload.data
  };

  self.registration.showNotification(notificationTitle, notificationOptions);
});