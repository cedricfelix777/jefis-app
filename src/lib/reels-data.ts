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

// Using reliable Firebase Storage placeholder paths as requested
export const allReels: Reel[] = [
    {
        id: 'reel-v-1',
        videoUrl: 'https://firebasestorage.googleapis.com/v0/b/studio-8835912465-6ce44.appspot.com/o/reels%2Fsample1.mp4?alt=media',
        caption: 'Checking out the latest flagship features! 📱✨ #SimuZe2 #TechReviews',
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
        videoUrl: 'https://firebasestorage.googleapis.com/v0/b/studio-8835912465-6ce44.appspot.com/o/reels%2Fsample2.mp4?alt=media',
        caption: 'Relaxing weekend vibes in Dar! 🌊🏙️ #Tanzania #Vibes',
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
        videoUrl: 'https://firebasestorage.googleapis.com/v0/b/studio-8835912465-6ce44.appspot.com/o/reels%2Fsample3.mp4?alt=media',
        caption: 'Performance meets portability. The M2 is a beast! 💻🚀',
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
    }
];
