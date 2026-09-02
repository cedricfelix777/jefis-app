import type { Comment } from './data';

export type Reel = {
    id: string;
    videoUrl: string;
    hlsUrl?: string;
    thumbnailUrl?: string;
    caption: string;
    likesCount: number;
    commentsCount: number;
    createdAt: string;
    type: 'business' | 'social';
    category?: string;
    username: string;
    userPhoto: string;
    userId: string;
    comments?: any[];
}

const now = new Date();

export const allReels: Reel[] = [
    {
        id: 'reel-v-1',
        userId: 'seller-3',
        username: 'Gadget_World',
        userPhoto: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=200',
        videoUrl: 'https://assets.mixkit.co/videos/preview/mixkit-girl-in-neon-light-dancing-23136-large.mp4',
        caption: 'Establishing the new tech node. 📱✨ #Jefis #Tech #Future',
        likesCount: 2450,
        commentsCount: 124,
        createdAt: new Date(now.getTime() - 1 * 60 * 60 * 1000).toISOString(),
        type: 'business',
        category: 'phone'
    },
    {
        id: 'reel-v-2',
        userId: 'seller-2',
        username: 'Arusha_Skate',
        userPhoto: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200',
        videoUrl: 'https://assets.mixkit.co/videos/preview/mixkit-skater-doing-a-trick-in-the-city-23010-large.mp4',
        caption: 'Sunday morning pulse at the clock tower. 🛹🏙️ #Arusha #Vibe',
        likesCount: 1200,
        commentsCount: 45,
        createdAt: new Date(now.getTime() - 4 * 60 * 60 * 1000).toISOString(),
        type: 'social'
    },
    {
        id: 'reel-v-3',
        userId: 'seller-4',
        username: 'Studio_Aesthetic',
        userPhoto: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=200',
        videoUrl: 'https://assets.mixkit.co/videos/preview/mixkit-fashion-model-posing-in-a-studio-23134-large.mp4',
        caption: 'Behind the scenes: Editorial node capture. 📸✨ #Fashion #Photography',
        likesCount: 3100,
        commentsCount: 89,
        createdAt: new Date(now.getTime() - 8 * 60 * 60 * 1000).toISOString(),
        type: 'social'
    }
];
