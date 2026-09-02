'use client';

/**
 * @fileOverview High-Fidelity Jefis Ecosystem Sample Data Seeder.
 * Deploys a diverse range of testing nodes including Reels, Multi-Category Listings, 
 * Multi-Media Social Posts, and Initial Communication Handshakes.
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
  setDoc,
  writeBatch,
  Firestore 
} from 'firebase/firestore';

const EXPIRY_OFFSET = 24 * 60 * 60 * 1000; // 24 Hours TTL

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
    console.log("🌿 Jefis Seeder: Initiating High-Fidelity Data Ingestion...");

    // 1. REELS: 3 Adaptive Video Nodes
    const reelsRef = collection(firestore, 'reels');
    const reels = [
      {
        ...commonMetadata,
        username: "jefis_tech",
        userPhoto: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=200",
        videoUrl: "https://assets.mixkit.co/videos/preview/mixkit-girl-in-neon-light-dancing-23136-large.mp4",
        caption: "Testing the high-fidelity low-light nodes on the new Jefis Studio. 🚀 #Tech #Neon",
        likesCount: 1240,
        commentsCount: 12,
        likedBy: []
      },
      {
        ...commonMetadata,
        username: "arusha_vibes",
        userPhoto: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200",
        videoUrl: "https://assets.mixkit.co/videos/preview/mixkit-skater-doing-a-trick-in-the-city-23010-large.mp4",
        caption: "Sunday morning cruise through the Arusha central hub. 🛹🌿 #SkateLife #Tanzania",
        likesCount: 890,
        commentsCount: 34,
        likedBy: []
      },
      {
        ...commonMetadata,
        username: "style_studio_tz",
        userPhoto: "https://images.unsplash.com/photo-1580489944761-15a19d654956?w=200",
        videoUrl: "https://assets.mixkit.co/videos/preview/mixkit-fashion-model-posing-in-a-studio-23134-large.mp4",
        caption: "Aesthetic Archive: New collection dropping Friday at Mlimani City. 👗✨ #Fashion #Dar",
        likesCount: 2100,
        commentsCount: 56,
        likedBy: []
      }
    ];

    for (const reel of reels) {
      await addDoc(reelsRef, reel);
    }

    // 2. SOCIAL POSTS: Video, Multi-Photo, and Standalone
    const socialRef = collection(firestore, 'socialPosts');
    const socialPosts = [
      {
        ...commonMetadata,
        userName: "OfficeArch_TZ",
        userAvatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=200",
        type: 'video',
        mediaType: 'video',
        mediaUrl: "https://assets.mixkit.co/videos/preview/mixkit-modern-apartment-living-room-with-large-windows-42416-large.mp4",
        content: "Establishing the new headquarters node in Masaki. Clean lines, zero lag. 🏢✨ #Architecture #Business",
        likes: 245,
        views: 8900
      },
      {
        ...commonMetadata,
        userName: "Ecosystem_Meet",
        userAvatar: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=200",
        type: 'photo',
        mediaType: 'image',
        images: [
            "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=800",
            "https://images.unsplash.com/photo-1523240795612-9a054b0db644?w=800",
            "https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=800",
            "https://images.unsplash.com/photo-1543269865-cbf427effbad?w=800",
            "https://images.unsplash.com/photo-1556761175-b413da4baf72?w=800"
        ],
        content: "5 High-Fidelity snapshots from the Jefis Community Meet in Mwanza. 🤝🌍 #Networking #GlobalDigitalCommunity",
        likes: 567,
        views: 12000
      },
      {
        ...commonMetadata,
        userName: "Zanzibar_Pulse",
        userAvatar: "https://images.unsplash.com/photo-1507525428034-b723a996f329?w=200",
        type: 'photo',
        mediaType: 'image',
        mediaUrl: "https://images.unsplash.com/photo-1471922694854-ff1b63b20054?w=1080",
        content: "Coordinate Sync: Stone Town Sunset. 🌅⚓ #Travel #Zanzibar",
        likes: 340,
        views: 4500
      }
    ];

    for (const post of socialPosts) {
      await addDoc(socialRef, post);
    }

    // 3. MARKETPLACE: Multi-Category Strategic Nodes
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
        isFeatured: true,
        images: ["https://images.unsplash.com/photo-1610945265064-0415794683bf?w=800"],
        description: "Premium Featured Listing. AI Integration active. High-fidelity display node.",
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
        description: "Ultimate engineering node for Jefis developers.",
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
        category: 'car',
        categorySlug: 'car',
        brand: 'Toyota',
        model: 'Land Cruiser V8',
        price: 185000000,
        currency: 'TZS',
        condition: 'Used',
        images: ["https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?w=800"],
        description: "High-terrain transport node. 4.5L Diesel. Direct from Japan.",
        location: { city: "Dar es Salaam", area: "Ilala" },
        seller: {
          displayName: "CarHub TZ",
          verifiedStatus: true,
          location: "Dar es Salaam",
          avatarUrl: "https://images.unsplash.com/photo-1560250097-0b93528c311a?w=200"
        }
      }
    ];

    for (const listing of listings) {
      await addDoc(marketRef, listing);
    }

    // 4. MESSAGES: 2 Direct + 1 Group Node
    const chatsRef = collection(firestore, 'chats');
    const sampleChats = [
        {
            id: `chat_direct_1_${userId}`,
            participants: [userId, 'sample_provider_1'],
            participantDetails: {
                [userId]: { displayName: 'You (Tester)', profilePictureUrl: '' },
                'sample_provider_1': { displayName: 'Tech Support Node', profilePictureUrl: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100' }
            },
            lastMessage: "Ecosystem handshake verified. 🌿",
            lastMessageTimestamp: serverTimestamp(),
            isGroup: false,
            isSampleData: true
        },
        {
            id: `chat_group_1_${userId}`,
            participants: [userId, 'sample_provider_1', 'sample_provider_2'],
            participantDetails: {
                [userId]: { displayName: 'You (Tester)' },
                'sample_provider_1': { displayName: 'Admin Alpha' },
                'sample_provider_2': { displayName: 'Admin Beta' }
            },
            groupName: "Jefis Tech Circle",
            groupAvatar: "https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=200",
            lastMessage: "Deploying next coordinate. 🚀",
            lastMessageTimestamp: serverTimestamp(),
            isGroup: true,
            type: 'public',
            isSampleData: true
        }
    ];

    for (const chat of sampleChats) {
        await setDoc(doc(chatsRef, chat.id), chat);
        // Add initial message node
        const msgRef = collection(firestore, 'chats', chat.id, 'messages');
        await addDoc(msgRef, {
            senderId: 'sample_provider_1',
            text: chat.lastMessage,
            timestamp: serverTimestamp(),
            status: 'read'
        });
    }

    return true;
  } catch (error) {
    console.error("❌ Jefis Seeder failure:", error);
    return false;
  }
}

export async function deleteExpiredSampleData(firestore: Firestore) {
  const collectionsToClean = ['reels', 'socialPosts', 'listings', 'chats'];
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
