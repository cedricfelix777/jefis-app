

import { PlaceHolderImages } from './placeholder-images';

const findImage = (id: string) => PlaceHolderImages.find(img => img.id === id)?.imageUrl || '';

type TextStyle = {
    fontWeight?: 'normal' | 'bold';
    fontStyle?: 'normal' | 'italic';
    textDecoration?: 'none' | 'underline';
    backgroundColor?: string;
    color?: string;
    fontFamily?: string;
    fontSize?: string;
};

export type SocialPost = {
  id: string;
  userId: string;
  userName: string;
  userAvatar: string;
  userVerificationStatus?: 'verified' | 'new' | 'unverified';
  content: string;
  contentStyle?: TextStyle;
  contentBackgroundImageUrl?: string;
  caption?: string;
  captionStyle?: TextStyle;
  mediaUrl?: string;
  mediaType?: 'image' | 'video' | 'file';
  mediaMetadata?: {
      name: string;
      size: number;
  };
  createdAt: string;
  likes: number;
  views: number;
  comments: any[];
};

const now = new Date();

export const socialPosts: SocialPost[] = [
    {
        id: 'social-1',
        userId: 'seller-1',
        userName: 'Apple Resellers TZ',
        userAvatar: findImage('user-1'),
        userVerificationStatus: 'verified',
        content: "Just enjoying the beautiful weather in Arusha today! ☀️ What's everyone up to?",
        createdAt: new Date(now.getTime() - 2 * 60 * 60 * 1000).toISOString(),
        likes: 15,
        views: 250,
        comments: [],
    },
    {
        id: 'social-2',
        userId: 'seller-3',
        userName: 'Gadget World',
        userAvatar: findImage('user-3'),
        userVerificationStatus: 'verified',
        content: "New shipment of gaming accessories just arrived!",
        contentBackgroundImageUrl: findImage('bg-2'),
        contentStyle: {
            fontWeight: 'bold',
            color: '#FFFFFF',
            fontSize: 'big',
            fontFamily: 'font-3',
        },
        caption: "Check out this amazing mechanical keyboard.",
        mediaUrl: 'https://images.unsplash.com/photo-1603481588273-2f908a9a7a1b?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3NDE5ODJ8MHwxfHNlYXJjaHwxfHxnYW1pbmclMjBrZXlib2FyZHxlbnwwfHx8fDE3NjYyNjA3NzJ8MA&ixlib=rb-4.1.0&q=80&w=1080',
        mediaType: 'image',
        createdAt: new Date(now.getTime() - 5 * 60 * 60 * 1000).toISOString(),
        likes: 42,
        views: 1200,
        comments: [],
    },
    {
        id: 'social-3',
        userId: 'seller-2',
        userName: 'Tech Savvy',
        userAvatar: findImage('user-2'),
        userVerificationStatus: 'new',
        content: "Quick tour of our shop in Mwanza! Come visit us for the best deals on electronics.",
        mediaUrl: 'https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyrides.mp4',
        mediaType: 'video',
        createdAt: new Date(now.getTime() - 1 * 24 * 60 * 60 * 1000).toISOString(),
        likes: 128,
        views: 5400,
        comments: [],
    },
    {
        id: 'social-4',
        userId: 'seller-4',
        userName: 'Fast Phones',
        userAvatar: findImage('user-4'),
        userVerificationStatus: 'unverified',
        content: `Framez of the day: "The best way to predict the future is to create it." - Peter Drucker #motivation #tech`,
        createdAt: new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000).toISOString(),
        likes: 88,
        views: 1800,
        comments: [],
    },
    {
        id: 'social-5',
        userId: 'seller-1',
        userName: 'Apple Resellers TZ',
        userAvatar: findImage('user-1'),
        userVerificationStatus: 'verified',
        content: "Here is our updated product catalog for this month. Check out the new arrivals!",
        mediaUrl: '#', // This is a placeholder URL
        mediaType: 'file',
        mediaMetadata: {
            name: 'SimuZe2_Product_Catalog.pdf',
            size: 2097152 // 2MB
        },
        createdAt: new Date(now.getTime() - 3 * 24 * 60 * 60 * 1000).toISOString(),
        likes: 45,
        views: 950,
        comments: [],
    }
];
