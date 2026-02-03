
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
        id: 'business-reel-1',
        videoUrl: 'https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4',
        caption: 'See the Pixel 8 Pro in action! Smooth, fast, and an incredible camera.',
        likes: 1203,
        commentsCount: 45,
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
        id: 'social-reel-1',
        videoUrl: 'https://storage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
        caption: 'Having a great time exploring the city!',
        likes: 543,
        commentsCount: 22,
        createdAt: new Date(now.getTime() - 3 * 60 * 60 * 1000).toISOString(),
        type: 'social',
        user: {
            id: 'seller-2',
            name: 'Tech Savvy',
            avatarUrl: findImage('user-2'),
            avatarHint: findImageHint('user-2'),
        },
        comments: [],
    },
    {
        id: 'business-reel-2',
        videoUrl: 'https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyrides.mp4',
        caption: 'The MacBook Air M2 is perfect for work on the go. Ultra-light, ultra-powerful.',
        likes: 2567,
        commentsCount: 123,
        createdAt: new Date(now.getTime() - 5 * 60 * 60 * 1000).toISOString(),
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
        id: 'social-reel-2',
        videoUrl: 'https://storage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4',
        caption: 'Just a beautiful sunset.',
        likes: 987,
        commentsCount: 15,
        createdAt: new Date(now.getTime() - 8 * 60 * 60 * 1000).toISOString(),
        type: 'social',
        user: {
            id: 'seller-4',
            name: 'Fast Phones',
            avatarUrl: findImage('user-4'),
            avatarHint: findImageHint('user-4'),
        },
        comments: [],
    },
    {
        id: 'business-reel-3',
        videoUrl: 'https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerMeltdowns.mp4',
        caption: 'This RAV4 handles any road with ease. Come for a test drive!',
        likes: 842,
        commentsCount: 30,
        createdAt: new Date(now.getTime() - 12 * 60 * 60 * 1000).toISOString(),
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
