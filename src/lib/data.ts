
import { PlaceHolderImages } from './placeholder-images';

const findImage = (id: string) => PlaceHolderImages.find(img => img.id === id)?.imageUrl || '';
const findImageHint = (id: string) => PlaceHolderImages.find(img => img.id === id)?.imageHint || '';

export type Product = {
  id: string;
  category: 'Phone' | 'Laptop' | 'Accessory' | 'Appliance' | 'Furniture' | 'Clothes' | 'Shoes' | 'Hardware' | 'PC' | 'Gadget' | 'Cars and Motors' | 'Services';
  subCategory?: string;
  brand: string;
  model: string;
  price: number;
  currency: string;
  seller: {
    id:string;
    name: string;
    location: string;
    contact: string;
    avatarUrl: string;
    avatarHint: string;
  };
  imageUrls: string[];
  imageHints: string[];
  storage: string;
  status: 'New' | 'Used';
  color: string;
  description: string;
  postedAt: string;
  likes: number;
};

export type Comment = {
  id: string;
  productId?: string;
  user: {
    id: string;
    name: string;
    avatarUrl: string;
    avatarHint: string;
  };
  userId: string;
  userName: string;
  userAvatar: string;
  text: string;
  timestamp: string | any;
  datePublished?: any;
  parentCommentId?: string | null;
  likes?: number;
};

export const serviceSubCategories = {
    "health-wellness": { name: "Health & Wellness", query: "health-wellness" },
    "financial-services": { name: "Financial Services", query: "financial-services" },
    "business-professional": { name: "Business & Professional", query: "business-professional" },
    "building-construction": { name: "Building & Construction", query: "building-construction" },
    "legal-services": { name: "Legal Services", query: "legal-services" },
    "community-government": { name: "Community & Government", query: "community-government" },
    "security-services": { name: "Security", query: "security-services" },
    "events-entertainment": { name: "Events & Entertainment", query: "events-entertainment" }
};

export const products: Product[] = [
  {
    id: '1',
    category: 'Phone',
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
    imageUrls: [findImage('phone-1-a'), findImage('phone-1-b'), findImage('phone-1-c')],
    imageHints: [findImageHint('phone-1-a'), findImageHint('phone-1-b'), findImageHint('phone-1-c')],
    storage: '256GB',
    status: 'Used',
    color: 'Obsidian',
    description: 'The latest Pixel phone with the best camera and AI features. Barely used, in pristine condition.',
    postedAt: '2024-07-29T10:00:00Z',
    likes: 25,
  },
  {
    id: '14',
    category: 'Cars and Motors',
    brand: 'Toyota',
    model: 'RAV4',
    price: 45000000,
    currency: 'TZS',
    seller: {
      id: 'seller-2',
      name: 'Auto Deals TZ',
      location: 'Mwanza',
      contact: '+255723456789',
      avatarUrl: findImage('user-2'),
      avatarHint: findImageHint('user-2'),
    },
    imageUrls: ['https://picsum.photos/seed/car1/800/600'],
    imageHints: ['suv car'],
    storage: '2018 Model',
    status: 'Used',
    color: 'Pearl White',
    description: 'A reliable and fuel-efficient Toyota RAV4. Well-maintained with full service history. Perfect for city and upcountry drives.',
    postedAt: '2024-07-30T08:00:00Z',
    likes: 58,
  },
  {
    id: '2',
    category: 'Phone',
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
    imageUrls: [findImage('phone-2')],
    imageHints: [findImageHint('phone-2')],
    storage: '512GB',
    status: 'New',
    color: 'Phantom Black',
    description: 'A powerhouse of a phone with a stunning display and versatile S Pen. Perfect for productivity and gaming.',
    postedAt: '2024-07-28T10:00:00Z',
    likes: 42,
  },
  {
    id: '15',
    category: 'Services',
    subCategory: 'Business & Professional',
    brand: 'Creative Solutions',
    model: 'Graphic Design & Branding',
    price: 150000,
    currency: 'TZS',
    seller: {
      id: 'seller-1',
      name: 'Cedric Designs',
      location: 'Arusha',
      contact: '+255734567890',
      avatarUrl: findImage('user-1'),
      avatarHint: findImageHint('user-1'),
    },
    imageUrls: ['https://picsum.photos/seed/design1/800/600'],
    imageHints: ['design logo'],
    storage: 'Per Project',
    status: 'New',
    color: 'N/A',
    description: 'Professional logo design, business cards, and full branding packages for startups and established businesses. Let\'s make your brand stand out!',
    postedAt: '2024-07-29T14:00:00Z',
    likes: 22,
  },
  {
    id: '16',
    category: 'Services',
    subCategory: 'Health & Wellness',
    brand: 'Afya Bora Clinic',
    model: 'General Medical Consultation',
    price: 20000,
    currency: 'TZS',
    seller: {
      id: 'seller-4',
      name: 'Afya Bora Clinic',
      location: 'Dodoma',
      contact: '+255745678901',
      avatarUrl: findImage('user-4'),
      avatarHint: findImageHint('user-4'),
    },
    imageUrls: ['https://picsum.photos/seed/hospital1/800/600'],
    imageHints: ['doctor stethoscope'],
    storage: 'Per Visit',
    status: 'New',
    color: 'N/A',
    description: 'Comprehensive health check-ups and consultations with experienced doctors. Your health is our priority.',
    postedAt: '2024-07-28T11:00:00Z',
    likes: 15,
  },
  {
    id: '17',
    category: 'Services',
    subCategory: 'Events & Entertainment',
    brand: 'DJ Spark',
    model: 'Professional DJ Services',
    price: 450000,
    currency: 'TZS',
    seller: {
      id: 'seller-3',
      name: 'DJ Spark',
      location: 'Dar es Salaam',
      contact: '+255712345678',
      avatarUrl: findImage('user-3'),
      avatarHint: findImageHint('user-3'),
    },
    imageUrls: ['https://picsum.photos/seed/dj1/800/600'],
    imageHints: ['dj turntable'],
    storage: 'Per Event',
    status: 'New',
    color: 'N/A',
    description: 'Bringing the beat to your wedding, corporate event, or private party. State-of-the-art equipment and a massive music library.',
    postedAt: '2024-07-27T18:00:00Z',
    likes: 38,
  },
  {
    id: '7',
    category: 'PC',
    brand: 'Apple',
    model: 'MacBook Air M2',
    price: 3200000,
    currency: 'TZS',
    seller: {
      id: 'seller-1',
      name: 'Apple Resellers TZ',
      location: 'Arusha',
      contact: '+255734567890',
      avatarUrl: findImage('user-1'),
      avatarHint: findImageHint('user-1'),
    },
    imageUrls: [findImage('laptop-1')],
    imageHints: [findImageHint('laptop-1')],
    storage: '256GB',
    status: 'New',
    color: 'Midnight',
    description: 'Brand new MacBook Air with the powerful M2 chip. Lightweight, fast, and perfect for students or professionals.',
    postedAt: '2024-07-27T12:00:00Z',
    likes: 18,
  },
  {
    id: '10',
    category: 'Appliance',
    brand: 'Hisense',
    model: 'Fridge',
    price: 850000,
    currency: 'TZS',
    seller: {
        id: 'seller-2',
        name: 'Home Goods TZ',
        location: 'Mwanza',
        contact: '+255723456789',
        avatarUrl: findImage('user-2'),
        avatarHint: findImageHint('user-2'),
    },
    imageUrls: ['https://picsum.photos/seed/appliance1/600/800'],
    imageHints: ['fridge appliance'],
    storage: '200L',
    status: 'Used',
    color: 'Silver',
    description: 'Slightly used Hisense refrigerator, works perfectly. Great for a small family.',
    postedAt: '2024-07-20T11:00:00Z',
    likes: 8,
  },
  {
    id: '11',
    category: 'Furniture',
    brand: 'Generic',
    model: 'Wooden Sofa Set',
    price: 1200000,
    currency: 'TZS',
    seller: {
        id: 'seller-4',
        name: 'Comfort Zone',
        location: 'Dar es Salaam',
        contact: '+255745678901',
        avatarUrl: findImage('user-4'),
        avatarHint: findImageHint('user-4'),
    },
    imageUrls: ['https://picsum.photos/seed/furniture1/800/600'],
    imageHints: ['sofa furniture'],
    storage: '5-seater',
    status: 'New',
    color: 'Brown',
    description: 'Brand new, locally made wooden sofa set. Strong and durable for your living room.',
    postedAt: '2024-07-19T16:00:00Z',
    likes: 15,
  },
  {
    id: '3',
    category: 'Phone',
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
    imageUrls: [findImage('phone-3')],
    imageHints: [findImageHint('phone-3')],
    storage: '256GB',
    status: 'Used',
    color: 'Space Black',
    description: 'Experience the dynamic island and an amazing camera system. The best iPhone experience you can get.',
    postedAt: '2024-07-27T10:00:00Z',
    likes: 55,
  },
  {
    id: '8',
    category: 'Gadget',
    brand: 'Anker',
    model: 'PowerCore 10000',
    price: 80000,
    currency: 'TZS',
    seller: {
      id: 'seller-4',
      name: 'Fast Phones',
      location: 'Dar es Salaam',
      contact: '+255745678901',
      avatarUrl: findImage('user-4'),
      avatarHint: findImageHint('user-4'),
    },
    imageUrls: [findImage('accessory-1')],
    imageHints: [findImageHint('accessory-1')],
    storage: '10000mAh',
    status: 'New',
    color: 'Black',
    description: 'A compact and portable power bank to keep your devices charged on the go.',
    postedAt: '2024-07-26T18:00:00Z',
    likes: 90,
  },
  {
    id: '4',
    category: 'Phone',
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
    imageUrls: [findImage('phone-4')],
    imageHints: [findImageHint('phone-4')],
    storage: '128GB',
    status: 'New',
    color: 'Titan Black',
    description: 'Blazing fast performance and quick charging. A true flagship killer.',
    postedAt: '2024-07-26T10:00:00Z',
    likes: 31,
  },
  {
    id: '12',
    category: 'Clothes',
    brand: 'Local Brand',
    model: 'Kitenge Shirt',
    price: 35000,
    currency: 'TZS',
    seller: {
        id: 'seller-1',
        name: 'Fashionista TZ',
        location: 'Dodoma',
        contact: '+255756789012',
        avatarUrl: findImage('user-1'),
        avatarHint: findImageHint('user-1'),
    },
    imageUrls: ['https://picsum.photos/seed/clothes1/600/800'],
    imageHints: ['kitenge shirt'],
    storage: 'Large',
    status: 'New',
    color: 'Multicolor',
    description: 'Vibrant and stylish Kitenge shirt for men. Perfect for special occasions.',
    postedAt: '2024-07-18T09:00:00Z',
    likes: 28,
  },
  {
    id: '13',
    category: 'Shoes',
    brand: 'Bata',
    model: 'Safari Boots',
    price: 120000,
    currency: 'TZS',
    seller: {
        id: 'seller-3',
        name: 'Gadget World',
        location: 'Dar es Salaam',
        contact: '+255712345678',
        avatarUrl: findImage('user-3'),
        avatarHint: findImageHint('user-3'),
    },
    imageUrls: ['https://picsum.photos/seed/shoes1/800/600'],
    imageHints: ['safari boots'],
    storage: 'Size 42',
    status: 'New',
    color: 'Tan',
    description: 'Classic and durable Bata Safari boots. Built to last.',
    postedAt: '2024-07-21T14:00:00Z',
    likes: 33,
  },
  {
    id: '5',
    category: 'Phone',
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
    imageUrls: [findImage('phone-5')],
    imageHints: [findImageHint('phone-5')],
    storage: '256GB',
    status: 'New',
    color: 'Alpine Blue',
    description: 'Leica co-engineered camera for stunning photos. Great value for money.',
    postedAt: '2024-07-25T10:00:00Z',
    likes: 22,
  },
  {
    id: '9',
    category: 'PC',
    brand: 'Dell',
    model: 'XPS 15',
    price: 4500000,
    currency: 'TZS',
    seller: {
      id: 'seller-2',
      name: 'Tech Savvy',
      location: 'Mwanza',
      contact: '+255723456789',
      avatarUrl: findImage('user-2'),
      avatarHint: findImageHint('user-2'),
    },
    imageUrls: [findImage('laptop-2')],
    imageHints: [findImageHint('laptop-2')],
    storage: '1TB SSD',
    status: 'Used',
    color: 'Silver',
    description: 'A powerful Windows laptop with a stunning 4K display. Ideal for creative professionals. Lightly used.',
    postedAt: '2024-07-24T15:00:00Z',
    likes: 12,
  },
  {
    id: '6',
    category: 'Phone',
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
    imageUrls: [findImage('phone-6')],
    imageHints: [findImageHint('phone-6')],
    storage: '256GB',
    status: 'Used',
    color: 'Dark Welkin',
    description: 'Affordable phone with a great camera setup for its price point. Perfect for everyday use.',
    postedAt: '2024-07-23T10:00:00Z',
    likes: 48,
  },
];

export const productComments: Comment[] = [
    {
        id: 'c1',
        productId: '1',
        user: { id: 'user-2', name: 'Asha', avatarUrl: findImage('user-2'), avatarHint: findImageHint('user-2') },
        text: 'Is the price negotiable?',
        timestamp: '2 hours ago',
        userId: 'user-2',
        userName: 'Asha',
        userAvatar: findImage('user-2'),
    },
    {
        id: 'c2',
        productId: '1',
        user: { id: 'user-4', name: 'Brian', avatarUrl: findImage('user-4'), avatarHint: findImageHint('user-4') },
        text: 'Does it come with the original box and accessories?',
        timestamp: '1 hour ago',
        userId: 'user-4',
        userName: 'Brian',
        userAvatar: findImage('user-4'),
    },
    {
        id: 'c3',
        productId: '1',
        user: { id: 'seller-3', name: 'Gadget World', avatarUrl: findImage('user-3'), avatarHint: findImageHint('user-3') },
        text: 'Price is slightly negotiable. Yes, comes with all original accessories.',
        timestamp: '30 minutes ago',
        userId: 'seller-3',
        userName: 'Gadget World',
        userAvatar: findImage('user-3'),
    },
    {
        id: 'c4',
        productId: '2',
        user: { id: 'user-1', name: 'Chris', avatarUrl: findImage('user-1'), avatarHint: findImageHint('user-1') },
        text: 'What is the battery health?',
        timestamp: '5 hours ago',
        userId: 'user-1',
        userName: 'Chris',
        userAvatar: findImage('user-1'),
    },
];

export type User = {
    id: string;
    name: string;
    email: string;
    avatarUrl: string;
    avatarHint: string;
};

export const loggedInUser: User = {
    id: 'user-5',
    name: 'Jane Doe',
    email: 'jane.doe@example.com',
    avatarUrl: findImage('user-1'),
    avatarHint: findImageHint('user-1'),
};
