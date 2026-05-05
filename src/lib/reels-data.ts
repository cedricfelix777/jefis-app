
import type { Comment } from './data';

export type Reel = {
    id: string;
    videoUrl: string;
    caption: string;
    likes: number;
    commentsCount: number;
    createdAt: string;
    type: 'business' | 'social';
    category?: string;
    user: {
        id: string;
        name: string;
        avatarUrl: string;
        avatarHint: string;
    };
    product?: {
        id: string;
        name: string;
    };
    comments: Comment[];
}

const now = new Date();

export const allReels: Reel[] = [
    {
        id: 'reel-v-1',
        videoUrl: 'https://assets.mixkit.co/videos/preview/mixkit-girl-in-neon-light-dancing-23136-large.mp4',
        caption: 'Unboxing the future! The latest tech arrivals are finally here. 📱✨ #SimuZe2 #Unboxing',
        likes: 2450,
        commentsCount: 124,
        createdAt: new Date(now.getTime() - 1 * 60 * 60 * 1000).toISOString(),
        type: 'business',
        category: 'phone',
        user: {
            id: 'seller-3',
            name: 'Gadget World',
            avatarUrl: 'https://picsum.photos/seed/user3/200',
            avatarHint: 'man portrait',
        },
        product: {
            id: '1',
            name: 'Pixel 8 Pro'
        },
        comments: [],
    },
    {
        id: 'reel-v-2',
        videoUrl: 'https://assets.mixkit.co/videos/preview/mixkit-skater-doing-a-trick-in-the-city-23010-large.mp4',
        caption: 'Sunday skating through the city streets. Catch the vibe! 🛹🏙️ #Tanzania #SkateLife',
        likes: 1200,
        commentsCount: 45,
        createdAt: new Date(now.getTime() - 4 * 60 * 60 * 1000).toISOString(),
        type: 'social',
        user: {
            id: 'seller-2',
            name: 'Asha Tech',
            avatarUrl: 'https://picsum.photos/seed/user2/200',
            avatarHint: 'woman portrait',
        },
        comments: [],
    },
    {
        id: 'reel-v-3',
        videoUrl: 'https://assets.mixkit.co/videos/preview/mixkit-young-man-walking-down-a-city-street-at-night-23131-large.mp4',
        caption: 'Performance meets style. This laptop is a beast for developers! 💻🚀 #CoderLife',
        likes: 4100,
        commentsCount: 230,
        createdAt: new Date(now.getTime() - 8 * 60 * 60 * 1000).toISOString(),
        type: 'business',
        category: 'pc',
        user: {
            id: 'seller-1',
            name: 'Apple Resellers TZ',
            avatarUrl: 'https://picsum.photos/seed/user1/200',
            avatarHint: 'person portrait',
        },
        product: {
            id: '7',
            name: 'MacBook Air M2'
        },
        comments: [],
    },
    {
        id: 'reel-v-4',
        videoUrl: 'https://assets.mixkit.co/videos/preview/mixkit-fashion-model-posing-in-a-studio-23134-large.mp4',
        caption: 'Studio vibes. New fashion collection dropping this Friday! 👗✨ #Fashion #Style',
        likes: 3200,
        commentsCount: 88,
        createdAt: new Date(now.getTime() - 12 * 60 * 60 * 1000).toISOString(),
        type: 'social',
        user: {
            id: 'seller-4',
            name: 'Style Studio',
            avatarUrl: 'https://picsum.photos/seed/user4/200',
            avatarHint: 'person portrait',
        },
        comments: [],
    },
    {
        id: 'reel-v-5',
        videoUrl: 'https://assets.mixkit.co/videos/preview/mixkit-man-working-out-at-the-gym-23133-large.mp4',
        caption: 'Morning grind. Get your fitness trackers now at 20% OFF! 💪⌚ #Fitness #Sale',
        likes: 1850,
        commentsCount: 32,
        createdAt: new Date(now.getTime() - 24 * 60 * 60 * 1000).toISOString(),
        type: 'business',
        category: 'gadget',
        user: {
            id: 'seller-3',
            name: 'Gadget World',
            avatarUrl: 'https://picsum.photos/seed/user3/200',
            avatarHint: 'man portrait',
        },
        comments: [],
    }
];
