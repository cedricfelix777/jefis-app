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
 * Updated to query /social_posts blueprint collection.
 */
export async function syncSocialPosts(firestore: Firestore) {
  const store = useSocializeStore.getState();
  const lastSync = store.lastSyncedTimestamp;
  
  const lastSyncTs = Timestamp.fromMillis(lastSync);

  try {
    const postsRef = collection(firestore, 'social_posts');
    
    const q = query(
      postsRef,
      where('timestamp', '>', lastSyncTs),
      orderBy('timestamp', 'desc')
    );

    const snapshot = await getDocs(q);
    
    if (!snapshot.empty) {
      const newPosts: SocialPost[] = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      } as SocialPost));

      store.upsertPosts(newPosts);
      
      const newestPost = newPosts[0];
      const newestTs = newestPost.timestamp?.toMillis?.() || new Date(newestPost.timestamp).getTime();
      store.setSyncTimestamp(newestTs);
      
      return newPosts.length;
    }
    
    return 0;
  } catch (error) {
    console.error("Incremental Sync Failure:", error);
    throw error;
  }
}