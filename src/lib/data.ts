import { PlaceHolderImages } from './placeholder-images';

const findImage = (id: string) => PlaceHolderImages.find(img => img.id === id)?.imageUrl || '';
const findImageHint = (id: string) => PlaceHolderImages.find(img => img.id === id)?.imageHint || '';

export type Phone = {
  id: string;
  brand: string;
  model: string;
  price: number;
  currency: string;
  seller: {
    id: string;
    name: string;
    location: string;
    contact: string;
    avatarUrl: string;
    avatarHint: string;
  };
  imageUrl: string;
  imageHint: string;
  storage: string;
  status: 'New' | 'Used';
  color: string;
  description: string;
};

export type Comment = {
  id: string;
  phoneId: string;
  user: {
    name: string;
    avatarUrl: string;
    avatarHint: string;
  };
  text: string;
  timestamp: string;
};

export const phones: Phone[] = [
  {
    id: '1',
    brand: 'Pixel',
    model: '8 Pro',
    price: 1900000,
    currency: 'TZS',
    seller: {
      id: 'seller-3',
      name: 'Gadget World',
      location: 'Dar es Salaam',
      contact: '+255712345678',
      avatarUrl: findImage('user-3'),
      avatarHint: findImageHint('user-3'),
    },
    imageUrl: findImage('phone-1'),
    imageHint: findImageHint('phone-1'),
    storage: '256GB',
    status: 'Used',
    color: 'Obsidian',
    description: 'The latest Pixel phone with the best camera and AI features. Barely used, in pristine condition.',
  },
  {
    id: '2',
    brand: 'Samsung',
    model: 'Galaxy S23 Ultra',
    price: 2400000,
    currency: 'TZS',
    seller: {
      id: 'seller-2',
      name: 'Tech Savvy',
      location: 'Mwanza',
      contact: '+255723456789',
      avatarUrl: findImage('user-2'),
      avatarHint: findImageHint('user-2'),
    },
    imageUrl: findImage('phone-2'),
    imageHint: findImageHint('phone-2'),
    storage: '512GB',
    status: 'New',
    color: 'Phantom Black',
    description: 'A powerhouse of a phone with a stunning display and versatile S Pen. Perfect for productivity and gaming.',
  },
  {
    id: '3',
    brand: 'iPhone',
    model: '14 Pro Max',
    price: 3000000,
    currency: 'TZS',
    seller: {
      id: 'seller-1',
      name: 'Apple Resellers TZ',
      location: 'Arusha',
      contact: '+255734567890',
      avatarUrl: findImage('user-1'),
      avatarHint: findImageHint('user-1'),
    },
    imageUrl: findImage('phone-3'),
    imageHint: findImageHint('phone-3'),
    storage: '256GB',
    status: 'Used',
    color: 'Space Black',
    description: 'Experience the dynamic island and an amazing camera system. The best iPhone experience you can get.',
  },
  {
    id: '4',
    brand: 'OnePlus',
    model: '11',
    price: 1600000,
    currency: 'TZS',
    seller: {
      id: 'seller-4',
      name: 'Fast Phones',
      location: 'Dar es Salaam',
      contact: '+255745678901',
      avatarUrl: findImage('user-4'),
      avatarHint: findImageHint('user-4'),
    },
    imageUrl: findImage('phone-4'),
    imageHint: findImageHint('phone-4'),
    storage: '128GB',
    status: 'New',
    color: 'Titan Black',
    description: 'Blazing fast performance and quick charging. A true flagship killer.',
  },
  {
    id: '5',
    brand: 'Xiaomi',
    model: '13T',
    price: 1300000,
    currency: 'TZS',
    seller: {
      id: 'seller-3',
      name: 'Gadget World',
      location: 'Dar es Salaam',
      contact: '+255712345678',
      avatarUrl: findImage('user-3'),
      avatarHint: findImageHint('user-3'),
    },
    imageUrl: findImage('phone-5'),
    imageHint: findImageHint('phone-5'),
    storage: '256GB',
    status: 'New',
    color: 'Alpine Blue',
    description: 'Leica co-engineered camera for stunning photos. Great value for money.',
  },
  {
    id: '6',
    brand: 'Tecno',
    model: 'Camon 20 Pro',
    price: 700000,
    currency: 'TZS',
    seller: {
      id: 'seller-1',
      name: 'Local Deals',
      location: 'Dodoma',
      contact: '+255756789012',
      avatarUrl: findImage('user-1'),
      avatarHint: findImageHint('user-1'),
    },
    imageUrl: findImage('phone-6'),
    imageHint: findImageHint('phone-6'),
    storage: '256GB',
    status: 'Used',
    color: 'Dark Welkin',
    description: 'Affordable phone with a great camera setup for its price point. Perfect for everyday use.',
  },
];

export const comments: Comment[] = [
    {
        id: 'c1',
        phoneId: '1',
        user: { name: 'Asha', avatarUrl: findImage('user-2'), avatarHint: findImageHint('user-2') },
        text: 'Is the price negotiable?',
        timestamp: '2 hours ago',
    },
    {
        id: 'c2',
        phoneId: '1',
        user: { name: 'Brian', avatarUrl: findImage('user-4'), avatarHint: findImageHint('user-4') },
        text: 'Does it come with the original box and accessories?',
        timestamp: '1 hour ago',
    },
    {
        id: 'c3',
        phoneId: '1',
        user: { name: 'Gadget World', avatarUrl: findImage('user-3'), avatarHint: findImageHint('user-3') },
        text: 'Price is slightly negotiable. Yes, comes with all original accessories.',
        timestamp: '30 minutes ago',
    },
    {
        id: 'c4',
        phoneId: '2',
        user: { name: 'Chris', avatarUrl: findImage('user-1'), avatarHint: findImageHint('user-1') },
        text: 'What is the battery health?',
        timestamp: '5 hours ago',
    },
];

export type User = {
    name: string;
    email: string;
    avatarUrl: string;
    avatarHint: string;
};

export const loggedInUser: User = {
    name: 'Jane Doe',
    email: 'jane.doe@example.com',
    avatarUrl: findImage('user-1'),
    avatarHint: findImageHint('user-1'),
};
