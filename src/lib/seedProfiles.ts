'use client';

import { Timestamp } from "firebase/firestore";

/**
 * @fileOverview High-Fidelity Jefis Mock Seed Hub.
 * Provides staging data for User 1 (Developer/Seller) and User 2 (Creator).
 * Optimized for local-first resolution to save Firestore reads.
 */

export interface MockProfile {
  id: string;
  displayName: string;
  username: string;
  profilePictureUrl: string;
  city: string;
  profession: string;
  bio_snippet: string;
  role: 'user' | 'seller' | 'admin' | 'moderator';
  verifiedStatus: boolean;
  interests: string[];
}

export const sampleProfiles: Record<string, MockProfile> = {
  'sample-user-1': {
    id: 'sample-user-1',
    displayName: 'Salim The Dev',
    username: 'salim_tech_tz',
    profilePictureUrl: 'https://picsum.photos/seed/salim/400/400',
    city: 'Dar es Salaam',
    profession: 'Full-Stack Developer & Tech Vendor',
    bio_snippet: 'Building the Jefis Engine | Rare tech samples available in my marketplace node. 🌿🚀',
    role: 'seller',
    verifiedStatus: true,
    interests: ['tech', 'gaming', 'business']
  },
  'sample-user-2': {
    id: 'sample-user-2',
    displayName: 'Amani UGC',
    username: 'amani_creator',
    profilePictureUrl: 'https://picsum.photos/seed/amani/400/400',
    city: 'Arusha',
    profession: 'Community Manager & UGC Creator',
    bio_snippet: 'Establishing community vibes | Daily moments from the heart of Arusha. ✨',
    role: 'user',
    verifiedStatus: true,
    interests: ['life', 'fashion', 'social']
  }
};

// 1. MARKETPLACE SEED NODES
export const sampleListings = [
  {
    id: 'mock-listing-1',
    userId: 'sample-user-1',
    title: 'iPhone 14 Pro - Space Black',
    price: 2800000,
    currency: 'TZS',
    category: 'Electronics',
    images: ['https://picsum.photos/seed/iphone14/800/600'],
    location: { city: 'Dar es Salaam', area: 'Kinondoni' },
    isVerified: true,
    isPromoted: true,
    createdAt: Timestamp.now()
  },
  {
    id: 'mock-listing-2',
    userId: 'sample-user-1',
    title: 'Nike Air Max 270 (Limited)',
    price: 240000,
    currency: 'TZS',
    category: 'Fashion',
    images: ['https://picsum.photos/seed/nike/800/600'],
    location: { city: 'Dar es Salaam', area: 'Posta' },
    isVerified: true,
    createdAt: Timestamp.now()
  }
];

// 2. SOCIALIZE SEED NODES
export const sampleSocialPosts = [
  {
    id: 'mock-post-1',
    userId: 'sample-user-2',
    userName: 'Amani UGC',
    userAvatar: 'https://picsum.photos/seed/amani/400/400',
    type: 'framez',
    content: 'Looking for a UI Designer for a 3-month contract ($500/mo). Must be proficient in high-fidelity mobile design. 🎨',
    timestamp: Timestamp.now(),
    likes: 42,
    commentsCount: 8
  },
  {
    id: 'mock-post-2',
    userId: 'sample-user-2',
    userName: 'Amani UGC',
    userAvatar: 'https://picsum.photos/seed/amani/400/400',
    type: 'photo',
    content: 'Ecosystem Pulse: Arusha looking beautiful this morning! 🏔️✨',
    mediaUrl: 'https://picsum.photos/seed/arusha/800/1000',
    timestamp: Timestamp.now(),
    likes: 124,
    commentsCount: 15
  }
];

// 3. REELS SEED NODES
export const sampleReels = [
  {
    id: 'mock-reel-1',
    userId: 'sample-user-1',
    username: 'salim_tech_tz',
    videoUrl: 'https://assets.mixkit.co/videos/preview/mixkit-software-developer-working-on-code-42867-large.mp4',
    caption: 'Architecture reveal: Setting up the real-time gaming socket for Jefis. 🎮🔥',
    likesCount: 850,
    viewsCount: 4200,
    createdAt: Timestamp.now()
  }
];

/**
 * High-Fidelity Resolver Node.
 * Returns mock data for sample users or executes a silent fail for unknown IDs.
 */
export async function getProfileData(userId: string): Promise<MockProfile | null> {
  // Check Neural Cache first
  if (sampleProfiles[userId]) {
    console.log(`[Ecosystem Sync] Resolving identity ${userId} from Local Cache.`);
    return sampleProfiles[userId];
  }
  
  return null;
}

/**
 * Returns content associated with a mock user.
 */
export function getSampleContent(userId: string) {
  return {
    listings: sampleListings.filter(l => l.userId === userId),
    posts: sampleSocialPosts.filter(p => p.userId === userId),
    reels: sampleReels.filter(r => r.userId === userId)
  };
}
