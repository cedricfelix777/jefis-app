'use client';

/**
 * @fileOverview Jefis Ecosystem Data Seeder.
 * Generates verified sample documents for UI/UX layout testing.
 * 
 * PROTOCOLS:
 * 1. Self-Destruct: Each node contains an 'expiresAt' timestamp (24h).
 * 2. Integrity: All nodes marked with 'isSampleData: true' for easy cleanup.
 * 3. Media: Uses high-fidelity public assets from Unsplash and Mixkit.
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

const EXPIRY_MS = 24 * 60 * 60 * 1000;

export async function seedSampleData(firestore: Firestore, userId: string) {
  const now = Date.now();
  const expiresAt = now + EXPIRY_MS;
  const commonFields = {
    userId,
    isSampleData: true,
    expiresAt,
    createdAt: serverTimestamp(),
    status: 'ready'
  };

  try {
    console.log("🌿 Jefis Seeder: Initiating Data Ingestion Protocol...");

    // 1. REELS SECTION (3 Sample Reels)
    const reelsRef = collection(firestore, 'reels');
    const reelsData = [
      {
        ...commonFields,
        username: "tech_visionary",
        userPhoto: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=200",
        videoUrl: "https://assets.mixkit.co/videos/preview/mixkit-girl-in-neon-light-dancing-23136-large.mp4",
        caption: "Future tech is finally here! Checking out the new Jefis Studio nodes. 🚀 #Tech #Future",
        type: 'business',
        likesCount: 1240,
        commentsCount: 88
      },
      {
        ...commonFields,
        username: "arusha_vibes",
        userPhoto: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200",
        videoUrl: "https://assets.mixkit.co/videos/preview/mixkit-skater-doing-a-trick-in-the-city-23010-large.mp4",
        caption: "Sunday morning cruise through the Arusha streets. 🛹🌿 #Vibe #Tanzania",
        type: 'social',
        likesCount: 950,
        commentsCount: 12
      },
      {
        ...commonFields,
        username: "urban_explorer",
        userPhoto: "https://images.unsplash.com/photo-1599566150163-29194dcaad36?w=200",
        videoUrl: "https://assets.mixkit.co/videos/preview/mixkit-young-man-walking-down-a-city-street-at-night-23131-large.mp4",
        caption: "Night city aesthetics with the Jefis low-light node. ✨🌃 #Photography #Night",
        type: 'social',
        likesCount: 4200,
        commentsCount: 230
      }
    ];

    for (const reel of reelsData) {
      await addDoc(reelsRef, reel);
    }

    // 2. SOCIALIZE PANEL (4 Sample Feed Posts)
    const socialRef = collection(firestore, 'socialPosts');
    const socialData = [
      {
        ...commonFields,
        userName: "MediaMaster",
        userAvatar: "https://images.unsplash.com/photo-1527980965255-d3b416303d12?w=200",
        type: 'video',
        mediaType: 'video',
        mediaUrl: "https://assets.mixkit.co/videos/preview/mixkit-fashion-model-posing-in-a-studio-23134-large.mp4",
        content: "Our new studio session is finally archived. Check the quality on these nodes! 👗✨",
        likes: 340,
        views: 12000
      },
      {
        ...commonFields,
        userName: "SnapshotHero",
        userAvatar: "https://images.unsplash.com/photo-1580489944761-15a19d654956?w=200",
        type: 'photo',
        mediaType: 'image',
        mediaUrl: "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=1080",
        content: "Crisp aesthetics in the early morning light. ☀️ #Morning #Aesthetic",
        likes: 120,
        views: 4500
      },
      {
        ...commonFields,
        userName: "FashionPulse",
        userAvatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200",
        type: 'photo',
        images: [
          "https://images.unsplash.com/photo-1523381210434-271e8be1f52b?w=800",
          "https://images.unsplash.com/photo-1589310243389-96a5483213a8?w=800",
          "https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=800",
          "https://images.unsplash.com/photo-1551028150-64b9f398f678?w=800"
        ],
        content: "Full collection revealed. Swipe through the latest seasonal threads. 👗👟",
        likes: 890,
        views: 22000
      },
      {
        ...commonFields,
        userName: "MixedVibes",
        userAvatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=200",
        type: 'video',
        mediaType: 'video',
        mediaUrl: "https://assets.mixkit.co/videos/preview/mixkit-man-working-out-at-the-gym-23133-large.mp4",
        images: [
          "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=800",
          "https://images.unsplash.com/photo-1517836357463-d25dfeac3438?w=800",
          "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=800"
        ],
        content: "Training montage + progress archives. Consistency is the primary node. 💪🔥",
        likes: 1540,
        views: 48000
      }
    ];

    for (const post of socialData) {
      await addDoc(socialRef, post);
    }

    // 3. MARKETPLACE HUB (3 Sample Listings)
    const marketplaceRef = collection(firestore, 'listings');
    const marketData = [
      {
        ...commonFields,
        category: 'phone',
        categorySlug: 'phone',
        brand: 'Samsung',
        model: 'Galaxy S24 Ultra',
        price: 2800000,
        currency: 'TZS',
        condition: 'New',
        images: ["https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?w=800"],
        description: "Official Jefis certified listing. Sealed box with warranty.",
        location: { city: "Dar es Salaam", area: "Masaki" },
        seller: {
          displayName: "Premium Tech Node",
          verifiedStatus: true,
          location: "Dar es Salaam",
          avatarUrl: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=200"
        }
      },
      {
        ...commonFields,
        category: 'pc',
        categorySlug: 'pc',
        brand: 'Apple',
        model: 'MacBook Pro M3',
        price: 5400000,
        currency: 'TZS',
        condition: 'Excellent',
        images: ["https://images.unsplash.com/photo-1517336712461-481bf771df49?w=800"],
        description: "Powerhouse for developers. 16GB RAM / 512GB SSD.",
        location: { city: "Arusha", area: "Njiro" },
        seller: {
          displayName: "Elite Computing",
          verifiedStatus: true,
          location: "Arusha",
          avatarUrl: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=200"
        }
      },
      {
        ...commonFields,
        category: 'shoes',
        categorySlug: 'shoes',
        brand: 'Nike',
        model: 'Air Jordan 1 High',
        price: 450000,
        currency: 'TZS',
        condition: 'New',
        images: ["https://images.unsplash.com/photo-1584735175315-9d58238a06c4?w=800"],
        description: "Classic court style for the Jefis community.",
        location: { city: "Mwanza", area: "Ilemela" },
        seller: {
          displayName: "Urban Soles",
          verifiedStatus: false,
          location: "Mwanza",
          avatarUrl: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200"
        }
      }
    ];

    for (const listing of marketData) {
      await addDoc(marketplaceRef, listing);
    }

    console.log("✅ Jefis Seeder: Handshake Complete. 10 Sample nodes established.");
    return true;
  } catch (error) {
    console.error("❌ Jefis Seeder: Transmission Failure:", error);
    return false;
  }
}

/**
 * Purges expired sample data from the ecosystem.
 */
export async function deleteExpiredSampleData(firestore: Firestore) {
  const now = Date.now();
  const collections = ['reels', 'socialPosts', 'listings'];
  let purgeCount = 0;

  try {
    for (const colName of collections) {
      const q = query(
        collection(firestore, colName),
        where('isSampleData', '==', true),
        where('expiresAt', '<=', now)
      );

      const snapshot = await getDocs(q);
      const deletePromises = snapshot.docs.map(d => deleteDoc(doc(firestore, colName, d.id)));
      await Promise.all(deletePromises);
      purgeCount += snapshot.size;
    }

    if (purgeCount > 0) {
      console.log(`🧹 Jefis Janitor: Purged ${purgeCount} expired test nodes.`);
    }
  } catch (error) {
    console.warn("Jefis Janitor: Maintenance node busy.", error);
  }
}
