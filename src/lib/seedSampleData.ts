'use client';

/**
 * @fileOverview Jefis Ecosystem Sample Data Seeder & Cleanup Utility.
 */

import { 
  collection, 
  addDoc, 
  serverTimestamp, 
  query, 
  where, 
  getDocs, 
  deleteDoc, 
  doc, 
  Firestore 
} from 'firebase/firestore';

const EXPIRY_OFFSET = 24 * 60 * 60 * 1000; // 24 Hours

export async function runSampleSeeder(firestore: Firestore, userId: string) {
  const now = Date.now();
  const expiresAt = now + EXPIRY_OFFSET;
  
  const commonMetadata = {
    userId,
    isSampleData: true,
    expiresAt: expiresAt,
    createdAt: serverTimestamp(),
    status: 'ready' 
  };

  try {
    console.log("🌿 Jefis Seeder: Initiating Data Ingestion Pulse...");

    // 1. REELS (3 Nodes)
    const reelsRef = collection(firestore, 'reels');
    const reels = [
      {
        ...commonMetadata,
        username: "jefis_tech",
        userPhoto: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=200",
        videoUrl: "https://assets.mixkit.co/videos/preview/mixkit-girl-in-neon-light-dancing-23136-large.mp4",
        caption: "Testing the high-fidelity low-light nodes on the new Jefis Studio. 🚀 #Tech #Neon",
        likesCount: 124,
        commentsCount: 8,
        likedBy: []
      },
      {
        ...commonMetadata,
        username: "arusha_vibes",
        userPhoto: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200",
        videoUrl: "https://assets.mixkit.co/videos/preview/mixkit-skater-doing-a-trick-in-the-city-23010-large.mp4",
        caption: "Sunday morning cruise through the Arusha central hub. 🛹🌿 #SkateLife #Tanzania",
        likesCount: 89,
        commentsCount: 3,
        likedBy: []
      }
    ];

    for (const reel of reels) {
      await addDoc(reelsRef, reel);
    }

    // 2. SOCIAL POSTS
    const socialRef = collection(firestore, 'socialPosts');
    const socialPosts = [
      {
        ...commonMetadata,
        userName: "SnapshotExpert",
        userAvatar: "https://images.unsplash.com/photo-1527980965255-d3b416303d12?w=200",
        type: 'photo',
        mediaType: 'image',
        mediaUrl: "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=1080",
        content: "Crisp aesthetics archived in the morning pulse. ☀️ #Photography",
        likes: 45,
        views: 1200
      }
    ];

    for (const post of socialPosts) {
      await addDoc(socialRef, post);
    }

    // 3. MARKETPLACE (Includes a Featured Monetization Node)
    const marketRef = collection(firestore, 'listings');
    const listings = [
      {
        ...commonMetadata,
        category: 'phone',
        categorySlug: 'phone',
        brand: 'Samsung',
        model: 'Galaxy S24 Ultra',
        price: 2800000,
        currency: 'TZS',
        condition: 'New',
        isFeatured: true, // MONETIZED NODE
        images: ["https://images.unsplash.com/photo-1610945265064-0x34e5519bbf?w=800"],
        description: "Premium Featured Listing. High-fidelity display node.",
        location: { city: "Dar es Salaam", area: "Masaki" },
        status: 'available',
        seller: {
          displayName: "Premium Tech Node",
          verifiedStatus: true,
          location: "Dar es Salaam",
          avatarUrl: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=200"
        }
      },
      {
        ...commonMetadata,
        category: 'pc',
        categorySlug: 'pc',
        brand: 'Apple',
        model: 'MacBook Pro M3',
        price: 5400000,
        currency: 'TZS',
        condition: 'Excellent',
        images: ["https://images.unsplash.com/photo-1517336712461-481bf771df49?w=800"],
        description: "Ultimate engineering node.",
        location: { city: "Arusha", area: "Njiro" },
        status: 'available',
        seller: {
          displayName: "Elite Digital",
          verifiedStatus: true,
          location: "Arusha",
          avatarUrl: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=200"
        }
      }
    ];

    for (const listing of listings) {
      await addDoc(marketRef, listing);
    }

    return true;
  } catch (error) {
    console.error("❌ Jefis Seeder failure:", error);
    return false;
  }
}

export async function deleteExpiredSampleData(firestore: Firestore) {
  const collectionsToClean = ['reels', 'socialPosts', 'listings'];
  try {
    for (const colName of collectionsToClean) {
      const q = query(collection(firestore, colName), where('isSampleData', '==', true));
      const snapshot = await getDocs(q);
      const deletePromises = snapshot.docs.map(d => deleteDoc(doc(firestore, colName, d.id)));
      await Promise.all(deletePromises);
    }
    return true;
  } catch (error) {
    return false;
  }
}