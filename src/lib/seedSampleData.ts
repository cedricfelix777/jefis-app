'use client';

/**
 * @fileOverview Jefis Ecosystem Sample Data Seeder & Cleanup Utility.
 * 
 * This script establishes realistic test coordinates for the UI layouts
 * across the Marketplace, Socialize, and Reels hubs.
 * 
 * PROTOCOLS:
 * 1. Lifespan: All nodes expire exactly 24 hours after ingestion.
 * 2. Integrity: All nodes are flagged with 'isSampleData: true'.
 * 3. Scope: Isolated logic for safe triggering.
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
  Timestamp,
  Firestore 
} from 'firebase/firestore';

const EXPIRY_OFFSET = 24 * 60 * 60 * 1000; // 24 Hours

/**
 * Deploys a full set of sample data nodes to the ecosystem.
 */
export async function runSampleSeeder(firestore: Firestore, userId: string) {
  const now = Date.now();
  const expiresAt = now + EXPIRY_OFFSET;
  
  const commonMetadata = {
    userId,
    isSampleData: true,
    expiresAt: expiresAt,
    createdAt: serverTimestamp(),
    status: 'ready' // Direct access to feeds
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
      },
      {
        ...commonMetadata,
        username: "eco_architect",
        userPhoto: "https://images.unsplash.com/photo-1599566150163-29194dcaad36?w=200",
        videoUrl: "https://assets.mixkit.co/videos/preview/mixkit-young-man-walking-down-a-city-street-at-night-23131-large.mp4",
        caption: "Visualizing the future of the Global Digital Community. ✨ #Urban #Night",
        likesCount: 210,
        commentsCount: 15,
        likedBy: []
      }
    ];

    for (const reel of reels) {
      await addDoc(reelsRef, reel);
    }

    // 2. SOCIAL POSTS (4 Nodes: Photo, Video, Carousel, Mixed)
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
      },
      {
        ...commonMetadata,
        userName: "MotionMaster",
        userAvatar: "https://images.unsplash.com/photo-1580489944761-15a19d654956?w=200",
        type: 'video',
        mediaType: 'video',
        mediaUrl: "https://assets.mixkit.co/videos/preview/mixkit-fashion-model-posing-in-a-studio-23134-large.mp4",
        content: "Ecosystem studio session: Analyzing movement and shadow nodes. 👗✨",
        likes: 132,
        views: 5400
      },
      {
        ...commonMetadata,
        userName: "StyleArchive",
        userAvatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200",
        type: 'photo',
        images: [
          "https://images.unsplash.com/photo-1523381210434-271e8be1f52b?w=800",
          "https://images.unsplash.com/photo-1589310243389-96a5483213a8?w=800",
          "https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=800",
          "https://images.unsplash.com/photo-1551028150-64b9f398f678?w=800"
        ],
        content: "A 4-tier visual deep dive into the new seasonal threads. Swipe for more. 👟🧥",
        likes: 88,
        views: 2200
      },
      {
        ...commonMetadata,
        userName: "VibeMixer",
        userAvatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=200",
        type: 'photo',
        mediaType: 'mixed',
        images: [
          "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=800",
          "https://images.unsplash.com/photo-1517836357463-d25dfeac3438?w=800",
          "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=800"
        ],
        mediaUrl: "https://assets.mixkit.co/videos/preview/mixkit-man-working-out-at-the-gym-23133-large.mp4",
        content: "Consistency node established. 3 photos + 1 video logic verification. 💪🔥",
        likes: 156,
        views: 3100
      }
    ];

    for (const post of socialPosts) {
      await addDoc(socialRef, post);
    }

    // 3. MARKETPLACE (3 Nodes)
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
        images: ["https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?w=800"],
        description: "Official Jefis certified listing. High-fidelity display node.",
        location: { city: "Dar es Salaam", area: "Masaki" },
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
        description: "Ultimate engineering node. 16GB Unified Memory / 512GB SSD.",
        location: { city: "Arusha", area: "Njiro" },
        seller: {
          displayName: "Elite Digital",
          verifiedStatus: true,
          location: "Arusha",
          avatarUrl: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=200"
        }
      },
      {
        ...commonMetadata,
        category: 'shoes',
        categorySlug: 'shoes',
        brand: 'Nike',
        model: 'Air Jordan 1 High',
        price: 450000,
        currency: 'TZS',
        condition: 'New',
        images: ["https://images.unsplash.com/photo-1584735175315-9d58238a06c4?w=800"],
        description: "Classic court aesthetic for the Jefis community.",
        location: { city: "Mwanza", area: "Ilemela" },
        seller: {
          displayName: "Urban Soles",
          verifiedStatus: false,
          location: "Mwanza",
          avatarUrl: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200"
        }
      }
    ];

    for (const listing of listings) {
      await addDoc(marketRef, listing);
    }

    console.log("✅ Jefis Seeder: Handshake Complete. 10 nodes deployed.");
    return true;
  } catch (error) {
    console.error("❌ Jefis Seeder: Transmission Failure:", error);
    return false;
  }
}

/**
 * Purges expired sample data nodes from the ecosystem archive.
 */
export async function deleteExpiredSampleData(firestore: Firestore) {
  const now = Date.now();
  const collectionsToClean = ['reels', 'socialPosts', 'listings'];
  let totalPurged = 0;

  try {
    for (const colName of collectionsToClean) {
      const q = query(
        collection(firestore, colName),
        where('isSampleData', '==', true),
        where('expiresAt', '<=', now)
      );

      const snapshot = await getDocs(q);
      const deletePromises = snapshot.docs.map(d => deleteDoc(doc(firestore, colName, d.id)));
      await Promise.all(deletePromises);
      totalPurged += snapshot.size;
    }

    if (totalPurged > 0) {
      console.log(`🧹 Jefis Maintenance: Purged ${totalPurged} expired sample nodes.`);
    }
  } catch (error) {
    console.warn("Jefis Maintenance: Cleanup node busy.", error);
  }
}
