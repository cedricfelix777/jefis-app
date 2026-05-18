
'use client';

import { ref, onValue, set, onDisconnect, serverTimestamp, Database } from 'firebase/database';

/**
 * @fileOverview High-efficiency Presence Service using Firebase Realtime Database.
 * Minimizes Firestore costs by handling transient online/offline states in RTDB.
 */

export const updatePresence = (database: Database, userId: string, isOnline: boolean) => {
  const presenceRef = ref(database, `presence/${userId}`);
  
  if (isOnline) {
    // Set online status
    set(presenceRef, {
      online: true,
      lastSeen: serverTimestamp(),
      platform: 'web'
    });

    // Configure automatic cleanup on disconnect (close tab, crash, etc.)
    onDisconnect(presenceRef).set({
      online: false,
      lastSeen: serverTimestamp()
    });
  } else {
    set(presenceRef, {
      online: false,
      lastSeen: serverTimestamp()
    });
  }
};

export const subscribeToPresence = (database: Database, userId: string, callback: (data: { online: boolean, lastSeen: number }) => void) => {
  const presenceRef = ref(database, `presence/${userId}`);
  return onValue(presenceRef, (snapshot) => {
    if (snapshot.exists()) {
      callback(snapshot.val());
    } else {
      callback({ online: false, lastSeen: Date.now() });
    }
  });
};
