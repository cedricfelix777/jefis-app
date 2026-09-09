
"use client";

import { initializeApp, getApps, getApp } from "firebase/app";
import { 
  initializeFirestore, 
  persistentLocalCache, 
  persistentMultipleTabManager 
} from "firebase/firestore";
import { getAuth } from "firebase/auth";
import { getAnalytics, isSupported } from "firebase/analytics";

const firebaseConfig = {
  apiKey: "AIzaSyCiGVJtTTryaMer3jjZy5c4tDR8wW4Dwwc",
  authDomain: "studio-8835912465-6ce44.firebaseapp.com",
  databaseURL: "https://studio-8835912465-6ce44-default-rtdb.europe-west1.firebasedatabase.app",
  projectId: "studio-8835912465-6ce44",
  storageBucket: "studio-8835912465-6ce44.firebasestorage.app",
  messagingSenderId: "799496719866",
  appId: "1:799496719866:web:64946f299ecf9e32bc2843",
  measurementId: "G-2RYQKF5DTZ"
};

// Ensure single app instance across hot reloads
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();

// Force long-polling to prevent WebSocket connection timeouts in workstation/browser environments
export const db = initializeFirestore(app, {
  experimentalForceLongPolling: true,
  localCache: persistentLocalCache({
    tabManager: persistentMultipleTabManager()
  })
});

export const auth = getAuth(app);

// Initialize Analytics safely on the client side only
if (typeof window !== "undefined") {
  isSupported().then((supported) => {
    if (supported) getAnalytics(app);
  });
}

export default app;
