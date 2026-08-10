import { PlaceHolderImages } from './placeholder-images';

const findImage = (id: string) => PlaceHolderImages.find(img => img.id === id)?.imageUrl || '';

export type JefisTagType = 'Sale' | 'Discount' | 'Promotion' | 'Markdown';

export type JefisTag = {
  id: string;
  type: JefisTagType;
  expiryDate: string;
  details: string;
};

export type UserAgreement = {
  userId: string;
  termsAccepted: boolean;
  disclaimerAccepted: boolean;
  acceptedAt: any;
  version: string;
  ipAddress: string;
  deviceInfo: string;
};

export type Offer = {
  active: boolean;
  discountPercent?: number;
  discountAmount?: number;
  endDate: any; // Firestore Timestamp
  reason: "Flash Sale" | "Seasonal" | "Clearance" | "Bundle Deal" | "New Seller" | "Custom";
  criteria?: string;
  createdAt: any; // Firestore Timestamp
};

export type Seller = {
    id: string;
    displayName: string;
    avatarUrl: string;
    avatarHint: string;
    verifiedStatus: boolean;
    totalSales: number;
    averageRating: number;
    reviewCount: number;
    joinedAt: string;
    country: string;
    location: string;
    contact: string;
};

export type Review = {
  id: string;
  buyerId: string;
  buyerName: string;
  rating: number;
  text: string;
  timestamp: any;
};

export type Product = {
  id: string;
  title: string; 
  category: string; 
  categorySlug: string;
  brand?: string;
  price: number;
  currency: string;
  userId?: string;
  sellerId?: string;
  sellerName?: string;
  seller: Seller;
  images: string[]; 
  imageHints?: string[];
  storage?: string;
  condition: 'New' | 'Used' | 'Excellent' | 'Good' | 'Fair' | 'Needs Renovation';
  status: 'available' | 'sold-out';
  color?: string;
  description: string;
  createdAt: any; 
  postedAt?: string;
  likes: number;
  location: {
    city: string;
    area: string;
  };
  jefisTags?: JefisTag[];
  offer?: Offer | null;
  isFeatured?: boolean; // Monetization Node
  isSponsored?: boolean; // Ad Node
  
  // Rental specific fields
  roomsAvailable?: number;
  roomType?: string;
  roomSize?: number;
  amenities?: string[];
  hasFixedPrice?: boolean;
  pricingStructure?: string;
  availabilityType?: string;
  availableFromDate?: any;
  checkInTime?: string;
  checkOutTime?: string;
  minimumStay?: number;
  smokingAllowed?: boolean;
  petsAllowed?: boolean;
  partiesAllowed?: boolean;
  cancellationPolicy?: string;
  houseRules?: string;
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

export const products: Product[] = [
  {
    id: 'p1',
    title: 'Apple iPhone 15 Pro Max',
    category: 'phone',
    categorySlug: 'phone',
    brand: 'Apple',
    price: 3200000,
    currency: 'TZS',
    location: { city: 'Dar es Salaam', area: 'Kinondoni' },
    isFeatured: true,
    seller: { 
      id: 's1', 
      displayName: 'Apple Center TZ', 
      country: 'Tanzania',
      location: 'Dar es Salaam', 
      contact: '071', 
      avatarUrl: findImage('user-1'), 
      avatarHint: 'man', 
      verifiedStatus: true, 
      averageRating: 4.8, 
      reviewCount: 200, 
      totalSales: 500, 
      joinedAt: '2022-01-01' 
    },
    images: ['https://picsum.photos/seed/iphone15/800/600'],
    storage: '256GB',
    condition: 'New',
    status: 'available',
    description: 'The latest flagship from Apple with Titanium body and A17 Pro chip.',
    createdAt: new Date('2024-08-01T10:00:00Z'),
    likes: 150,
    offer: {
        active: true,
        discountPercent: 10,
        reason: "Flash Sale",
        endDate: new Date(Date.now() + 1000 * 60 * 60 * 48),
        createdAt: new Date(),
        criteria: "First 10 buyers only"
    }
  }
];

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
  'gaming': { name: 'Gaming', query: 'gaming' },
  'smart-home': { name: 'Smart Home', query: 'smart-home' },
  'wearable-health': { name: 'Wearable & Health', query: 'wearable-health' },
};

export const constructionSubCategories: Record<string, SubCategory> = {
  'all': { name: 'All Construction', query: '' },
  'tools': { name: 'Tools', query: 'tools' },
  'materials': { name: 'Materials', query: 'materials' },
};

export const decorativeSubCategories: Record<string, SubCategory> = {
  'all': { name: 'All Decoratives', query: '' },
  'salons': { name: 'Salons', query: 'salons' },
  'interiors': { name: 'Interiors', query: 'interiors' },
};

export const staysEatsSubCategories: Record<string, SubCategory> = {
  'all': { name: 'All Stays & Eats', query: '' },
  'restaurants': { name: 'Restaurants', query: 'restaurants' },
  'hotels': { name: 'Hotels', query: 'hotels' },
};

export const consultingSubCategories: Record<string, SubCategory> = {
  'all': { name: 'All Consulting', query: '' },
  'auditing': { name: 'Auditing', query: 'auditing' },
  'tax-clearance': { name: 'Tax Clearance', query: 'tax-clearance' },
};

export const serviceSubCategories: Record<string, SubCategory> = {
  'all': { name: 'All Services', query: '' },
  'cleaning': { name: 'Cleaning', query: 'cleaning' },
  'delivery': { name: 'Delivery', query: 'delivery' },
};

export const clothesSubCategories: Record<string, SubCategory> = {
  'all': { name: 'All Clothes', query: '' },
  'men': { name: 'Men', query: 'men' },
  'women': { name: 'Women', query: 'women' },
};

export const shoeSubCategories: Record<string, SubCategory> = {
  'all': { name: 'All Shoes', query: '' },
  'sneakers': { name: 'Sneakers', query: 'sneakers' },
  'formal': { name: 'Formal', query: 'formal' },
};

export const applianceSubCategories: Record<string, SubCategory> = {
  'all': { name: 'All Appliances', query: '' },
  'fridge': { name: 'Fridge', query: 'fridge' },
  'washing-machine': { name: 'Washing Machine', query: 'washing-machine' },
};

export const furnitureSubCategories: Record<string, SubCategory> = {
  'all': { name: 'All Furniture', query: '' },
  'sofas': { name: 'Sofas', query: 'sofas' },
  'beds': { name: 'Beds', query: 'beds' },
};

export const hardwareSubCategories: Record<string, SubCategory> = {
  'all': { name: 'All Hardware', query: '' },
  'plumbing': { name: 'Plumbing', query: 'plumbing' },
  'electrical': { name: 'Electrical', query: 'electrical' },
};

export const rentalSubCategories: Record<string, SubCategory> = {
  'all': { name: 'All Rentals', query: '' },
  'guest-house': { name: 'Guest Houses', query: 'guest-house' },
  'rental-room': { name: 'Rental Rooms', query: 'rental-room' },
  'hotel-room': { name: 'Hotel Rooms', query: 'hotel-room' },
  'rental-land': { name: 'Land for Rent', query: 'rental-land' },
  'entertainment-hall': { name: 'Entertainment Halls', query: 'entertainment-hall' },
  'event-hall': { name: 'Event/Conference Halls', query: 'event-hall' },
};