'use client';

import { 
  collection, 
  query, 
  where, 
  orderBy, 
  getDocs, 
  Timestamp, 
  Firestore 
} from 'firebase/firestore';
import { useSocializeStore, SocialPost } from '../stores/socializeStore';

/**
 * @fileOverview Incremental Firestore Synchronization Node.
 * Only fetches documents that have been updated since the last local cache pulse.
 */
export async function syncSocialPosts(firestore: Firestore) {
  const store = useSocializeStore.getState();
  const lastSync = store.lastSyncedTimestamp;
  
  // Convert ms to Firestore Timestamp
  const lastSyncTs = Timestamp.fromMillis(lastSync);

  try {
    const postsRef = collection(firestore, 'socialPosts');
    
    // We query based on createdAt for new posts
    // In a high-fidelity system, 'updatedAt' would be preferred
    const q = query(
      postsRef,
      where('createdAt', '>', lastSyncTs),
      orderBy('createdAt', 'desc')
    );

    const snapshot = await getDocs(q);
    
    if (!snapshot.empty) {
      const newPosts: SocialPost[] = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      } as SocialPost));

      // Update Local Cache
      store.upsertPosts(newPosts);
      
      // Update Sync Mark
      const newestPost = newPosts[0];
      const newestTs = newestPost.createdAt?.toMillis?.() || new Date(newestPost.createdAt).getTime();
      store.setSyncTimestamp(newestTs);
      
      return newPosts.length;
    }
    
    return 0;
  } catch (error) {
    console.error("Incremental Sync Failure:", error);
    throw error;
  }
}
