
import { PlaceHolderImages } from './placeholder-images';

const findImage = (id: string) => PlaceHolderImages.find(img => img.id === id)?.imageUrl || '';
const findImageHint = (id: string) => PlaceHolderImages.find(img => img.id === id)?.imageHint || '';

export type JefisTagType = 'Sale' | 'Discount' | 'Promotion' | 'Markdown';

export type JefisTag = {
  id: string;
  type: JefisTagType;
  expiryDate: string;
  details: string;
};

export type Product = {
  id: string;
  category: 'Phone' | 'Laptop' | 'Accessory' | 'Appliance' | 'Furniture' | 'Clothes' | 'Shoes' | 'Hardware' | 'PC' | 'Gadget' | 'Cars and Motors' | 'Services' | 'Construction' | 'Decoratives' | 'Stays & Eats' | 'Consulting';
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
    verificationStatus: 'verified' | 'new' | 'unverified';
    rating?: number;
    totalSales?: number;
    joinedAt?: string;
  };
  imageUrls: string[];
  imageHints: string[];
  storage: string;
  condition: 'New' | 'Used';
  status: 'available' | 'sold-out';
  color: string;
  description: string;
  postedAt: string;
  likes: number;
  jefisTags?: JefisTag[];
};

export type Review = {
  id: string;
  buyerId: string;
  buyerName: string;
  rating: number;
  text: string;
  timestamp: string;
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
  mediaUrl?: string;
  mediaType?: 'image' | 'video';
  linkUrl?: string;
  isPinned?: boolean;
};

export type SubCategory = {
  name: string;
  query: string;
}

export const carSubCategories: Record<string, SubCategory> = {
  'all': { name: 'All Vehicles', query: '' },
  'cars': { name: 'Cars', query: 'cars' },
  'motorcycles-scooters': { name: 'Motorcycles & Scooters', query: 'motorcycles-scooters' },
  'commercial-utility': { name: 'Commercial & Utility', query: 'commercial-utility' },
};

export const phoneSubCategories: Record<string, SubCategory> = {
  'all-phones': { name: 'All Phones', query: '' },
  'network-internet': { name: 'Network & Internet', query: 'network-internet' },
  'phone-repair': { name: 'Repair Services', query: 'phone-repair' },
};

export const pcSubCategories: Record<string, SubCategory> = {
  'all-pcs': { name: 'All PCs', query: '' },
  'pc-repair': { name: 'Computer Repair', query: 'pc-repair' },
  'software-services': { name: 'Software Services', query: 'software-services' },
};

export const gadgetSubCategories: Record<string, SubCategory> = {
  'all-gadgets': { name: 'All Gadgets', query: '' },
  'mobile-communication': { name: 'Mobile & Communication', query: 'mobile-communication' },
  'computing-office': { name: 'Computing & Office', query: 'computing-office' },
  'audio-music': { name: 'Audio & Music', query: 'audio-music' },
  'gaming': { name: 'Gaming', query: 'gaming' },
  'smart-home': { name: 'Smart Home', query: 'smart-home' },
  'wearable-health': { name: 'Wearable & Health', query: 'wearable-health' },
  'camera-photography': { name: 'Camera & Photography', query: 'camera-photography' },
  'home-lifestyle': { name: 'Home & Lifestyle', query: 'home-lifestyle' },
  'car-travel': { name: 'Car & Travel', query: 'car-travel' },
  'accessories-addons': { name: 'Accessories & Add-Ons', query: 'accessories-addons' },
  'security-safety': { name: 'Security & Safety', query: 'security-safety' },
};

export const constructionSubCategories: Record<string, SubCategory> = {
  'all': { name: 'All Construction', query: '' },
  'tools': { name: 'Tools', query: 'tools' },
  'materials': { name: 'Materials', query: 'materials' },
  'equipment': { name: 'Equipment', query: 'equipment' },
};

export const decorativeSubCategories: Record<string, SubCategory> = {
  'all': { name: 'All Decoratives', query: '' },
  'salons': { name: 'Salons', query: 'salons' },
  'barber-shops': { name: 'Barber Shops', query: 'barber-shops' },
  'interiors': { name: 'Interiors', query: 'interiors' },
};

export const staysEatsSubCategories: Record<string, SubCategory> = {
  'all': { name: 'All Stays & Eats', query: '' },
  'restaurants': { name: 'Restaurants', query: 'restaurants' },
  'hotels': { name: 'Hotels', query: 'hotels' },
  'bars': { name: 'Bars', query: 'bars' },
  'lounges': { name: 'Lounges', query: 'lounges' },
  'guesthouses': { name: 'Guesthouses', query: 'guesthouses' },
};

export const consultingSubCategories: Record<string, SubCategory> = {
  'all': { name: 'All Consulting', query: '' },
  'auditing': { name: 'Auditing', query: 'auditing' },
  'health': { name: 'Health', query: 'health' },
  'construction-consulting': { name: 'Construction', query: 'construction-consulting' },
  'tax-clearance': { name: 'Tax Clearance', query: 'tax-clearance' },
};

export const serviceSubCategories: Record<string, SubCategory> = {
  'all': { name: 'All Services', query: '' },
  'cleaning': { name: 'Cleaning', query: 'cleaning' },
  'delivery': { name: 'Delivery', query: 'delivery' },
  'maintenance': { name: 'Maintenance', query: 'maintenance' },
};

export const clothesSubCategories: Record<string, SubCategory> = {
  'all': { name: 'All Clothes', query: '' },
  'men': { name: 'Men', query: 'men' },
  'women': { name: 'Women', query: 'women' },
  'kids': { name: 'Kids', query: 'kids' },
};

export const shoeSubCategories: Record<string, SubCategory> = {
  'all': { name: 'All Shoes', query: '' },
  'sneakers': { name: 'Sneakers', query: 'sneakers' },
  'formal': { name: 'Formal', query: 'formal' },
  'boots': { name: 'Boots', query: 'boots' },
};

export const applianceSubCategories: Record<string, SubCategory> = {
  'all': { name: 'All Appliances', query: '' },
  'fridge': { name: 'Fridge', query: 'fridge' },
  'washing-machine': { name: 'Washing Machine', query: 'washing-machine' },
  'microwave': { name: 'Microwave', query: 'microwave' },
};

export const furnitureSubCategories: Record<string, SubCategory> = {
  'all': { name: 'All Furniture', query: '' },
  'sofas': { name: 'Sofas', query: 'sofas' },
  'beds': { name: 'Beds', query: 'beds' },
  'tables': { name: 'Tables', query: 'tables' },
};

export const hardwareSubCategories: Record<string, SubCategory> = {
  'all': { name: 'All Hardware', query: '' },
  'plumbing': { name: 'Plumbing', query: 'plumbing' },
  'electrical': { name: 'Electrical', query: 'electrical' },
  'paint': { name: 'Paint', query: 'paint' },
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
      verificationStatus: 'verified',
      rating: 4.9,
      totalSales: 450,
      joinedAt: '2023-01-15'
    },
    imageUrls: [findImage('phone-1-a'), findImage('phone-1-b'), findImage('phone-1-c')],
    imageHints: [findImageHint('phone-1-a'), findImageHint('phone-1-b'), findImageHint('phone-1-c')],
    storage: '256GB',
    condition: 'Used',
    status: 'available',
    color: 'Obsidian',
    description: 'The latest Pixel phone with the best camera and AI features. Barely used, in pristine condition.',
    postedAt: '2024-07-29T10:00:00Z',
    likes: 25,
  },
  {
    id: '14',
    category: 'Cars and Motors',
    subCategory: 'cars',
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
      verificationStatus: 'verified',
      rating: 4.7,
      totalSales: 89,
      joinedAt: '2022-11-20'
    },
    imageUrls: [
      'https://picsum.photos/seed/car1/800/600',
      'https://picsum.photos/seed/car1-interior/800/600',
      'https://picsum.photos/seed/car1-side/800/600'
    ],
    imageHints: ['suv car', 'car interior', 'suv side'],
    storage: '2018 Model',
    condition: 'Used',
    status: 'available',
    color: 'Pearl White',
    description: 'A reliable and fuel-efficient Toyota RAV4. Well-maintained with full service history. Perfect for city and upcountry drives.',
    postedAt: '2024-07-30T08:00:00Z',
    likes: 58,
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
      verificationStatus: 'verified',
      rating: 4.8,
      totalSales: 210,
      joinedAt: '2023-05-10'
    },
    imageUrls: [findImage('laptop-1')],
    imageHints: [findImageHint('laptop-1')],
    storage: '256GB',
    condition: 'New',
    status: 'available',
    color: 'Midnight',
    description: 'Brand new MacBook Air with the powerful M2 chip. Lightweight, fast, and perfect for professionals.',
    postedAt: '2024-07-27T12:00:00Z',
    likes: 18,
  }
];
