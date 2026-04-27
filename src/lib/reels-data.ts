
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
        caption: 'Unboxing the new Pixel 8 Pro! The camera AI is actually insane. 📸✨ #tech #unboxing',
        likes: 1540,
        commentsCount: 88,
        createdAt: new Date(now.getTime() - 2 * 60 * 60 * 1000).toISOString(),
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
        caption: 'Morning vibes in Arusha! Exploring the hidden gems of the city. 🌿🏙️ #travel #tanzania',
        likes: 892,
        commentsCount: 34,
        createdAt: new Date(now.getTime() - 5 * 60 * 60 * 1000).toISOString(),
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
        caption: 'The MacBook Air M2 is finally here. Productivity has never looked this sleek. 💻🚀 #apple #macbook',
        likes: 3200,
        commentsCount: 156,
        createdAt: new Date(now.getTime() - 10 * 60 * 60 * 1000).toISOString(),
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
        caption: 'Dreaming of a digital future. #animation #art #vibes',
        likes: 450,
        commentsCount: 12,
        createdAt: new Date(now.getTime() - 24 * 60 * 60 * 1000).toISOString(),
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
        caption: 'Testing the Toyota RAV4 off-road capabilities. This machine handles everything! 🚙💨 #cars #toyota',
        likes: 2100,
        commentsCount: 67,
        createdAt: new Date(now.getTime() - 48 * 60 * 60 * 1000).toISOString(),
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
