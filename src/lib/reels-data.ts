
import { products } from './data';
import { PlaceHolderImages } from './placeholder-images';
import type { Comment } from './data';

const findImage = (id: string) => PlaceHolderImages.find(img => img.id === id)?.imageUrl || '';
const findImageHint = (id: string) => PlaceHolderImages.find(img => img.id === id)?.imageHint || '';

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
        videoUrl: 'https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4',
        caption: 'Checking out the latest flagship features! 📱✨ #SimuZe2 #TechReviews',
        likes: 2450,
        commentsCount: 124,
        createdAt: new Date(now.getTime() - 1 * 60 * 60 * 1000).toISOString(),
        type: 'business',
        category: 'phone',
        user: {
            id: 'seller-3',
            name: 'Gadget World',
            avatarUrl: findImage('user-3'),
            avatarHint: findImageHint('user-3'),
        },
        product: {
            id: '1',
            name: 'Pixel 8 Pro'
        },
        comments: [],
    },
    {
        id: 'reel-v-2',
        videoUrl: 'https://storage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
        caption: 'Relaxing weekend vibes in Dar! 🌊🏙️ #Tanzania #Vibes',
        likes: 1200,
        commentsCount: 45,
        createdAt: new Date(now.getTime() - 4 * 60 * 60 * 1000).toISOString(),
        type: 'social',
        user: {
            id: 'seller-2',
            name: 'Asha Tech',
            avatarUrl: findImage('user-2'),
            avatarHint: findImageHint('user-2'),
        },
        comments: [],
    },
    {
        id: 'reel-v-3',
        videoUrl: 'https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyrides.mp4',
        caption: 'Performance meets portability. The M2 is a beast! 💻🚀',
        likes: 4100,
        commentsCount: 230,
        createdAt: new Date(now.getTime() - 8 * 60 * 60 * 1000).toISOString(),
        type: 'business',
        category: 'pc',
        user: {
            id: 'seller-1',
            name: 'Apple Resellers TZ',
            avatarUrl: findImage('user-1'),
            avatarHint: findImageHint('user-1'),
        },
        product: {
            id: '7',
            name: 'MacBook Air M2'
        },
        comments: [],
    },
    {
        id: 'reel-v-4',
        videoUrl: 'https://storage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4',
        caption: 'The future of digital storytelling. #Art #Animation',
        likes: 670,
        commentsCount: 18,
        createdAt: new Date(now.getTime() - 12 * 60 * 60 * 1000).toISOString(),
        type: 'social',
        user: {
            id: 'seller-4',
            name: 'Brian Fast',
            avatarUrl: findImage('user-4'),
            avatarHint: findImageHint('user-4'),
        },
        comments: [],
    },
    {
        id: 'reel-v-5',
        videoUrl: 'https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerMeltdowns.mp4',
        caption: 'Pure power on the road. The RAV4 is ready for anything! 🚙💨',
        likes: 3100,
        commentsCount: 89,
        createdAt: new Date(now.getTime() - 24 * 60 * 60 * 1000).toISOString(),
        type: 'business',
        category: 'car',
        user: {
            id: 'seller-2',
            name: 'Auto Deals TZ',
            avatarUrl: findImage('user-2'),
            avatarHint: findImageHint('user-2'),
        },
        product: {
            id: '14',
            name: 'Toyota RAV4'
        },
        comments: [],
    }
];
