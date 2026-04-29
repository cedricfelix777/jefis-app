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

export const clothesSubCategories: Record<string, SubCategory> = {
  'all-clothes': { name: 'All Clothes', query: '' },
  'menswear': { name: 'Menswear', query: 'menswear' },
  'womenswear': { name: 'Womenswear', query: 'womenswear' },
  'sportswear': { name: 'Sportswear', query: 'sportswear' },
  'kidswear': { name: 'Kidswear', query: 'kidswear' },
  'special-clothing': { name: 'Seasonal & Special', query: 'special-clothing' },
};

export const shoeSubCategories: Record<string, SubCategory> = {
  'all-shoes': { name: 'All Shoes', query: '' },
  'mens-shoes': { name: 'Mens Shoes', query: 'mens-shoes' },
  'womens-shoes': { name: 'Womens Shoes', query: 'womens-shoes' },
  'sports-shoes': { name: 'Sports Shoes', query: 'sports-shoes' },
  'kids-shoes': { name: 'Kids Shoes', query: 'kids-shoes' },
  'special-shoes': { name: 'Seasonal & Special', query: 'special-shoes' },
};

export const applianceSubCategories: Record<string, SubCategory> = {
  'all-appliances': { name: 'All Appliances', query: '' },
  'fridges': { name: 'Fridges', query: 'fridges' },
  'tvs': { name: 'TVs', query: 'tvs' },
  'cookers': { name: 'Cookers & Kitchen', query: 'cookers' },
  'washing-machines': { name: 'Washing Machines', query: 'washing-machines' },
  'ac-coolers': { name: 'AC & Coolers', query: 'ac-coolers' },
  'vacuums': { name: 'Vacuum Cleaners', query: 'vacuums' },
  'water-heaters': { name: 'Water Heaters', query: 'water-heaters' },
  'curtains': { name: 'Curtains & Accessories', query: 'curtains' },
  'other': { name: 'Other Appliances', query: 'other' },
};

export const furnitureSubCategories: Record<string, SubCategory> = {
    'all-furniture': { name: 'All Furniture', query: '' },
    'sofas-seating': { name: 'Sofas & Seating', query: 'sofas-seating' },
    'beds-mattresses': { name: 'Beds & Mattresses', query: 'beds-mattresses' },
    'tables-desks': { name: 'Tables & Desks', query: 'tables-desks' },
    'storage-cabinets': { name: 'Storage & Cabinets', query: 'storage-cabinets' },
    'chairs-stools': { name: 'Chairs & Stools', query: 'chairs-stools' },
    'outdoor-furniture': { name: 'Outdoor Furniture', query: 'outdoor-furniture' },
    'home-decor': { name: 'Home Decor & Accessories', query: 'home-decor' },
    'kids-furniture': { name: 'Kids Furniture', query: 'kids-furniture' },
};

export const hardwareSubCategories: Record<string, SubCategory> = {
  'all-hardware': { name: 'All Hardware', query: '' },
  'power-tools': { name: 'Power Tools', query: 'power-tools' },
  'hand-tools': { name: 'Hand Tools', query: 'hand-tools' },
  'fasteners-fixings': { name: 'Fasteners & Fixings', query: 'fasteners-fixings' },
  'plumbing-supplies': { name: 'Plumbing Tools & Supplies', query: 'plumbing-supplies' },
  'electrical-hardware': { name: 'Electrical Hardware', query: 'electrical-hardware' },
  'construction-materials': { name: 'Construction Materials', query: 'construction-materials' },
  'paint-accessories': { name: 'Paint & Accessories', query: 'paint-accessories' },
  'locks-security': { name: 'Locks & Security Hardware', query: 'locks-security' },
  'gardening-tools': { name: 'Gardening & Outdoor Tools', query: 'gardening-tools' },
  'storage-organizers': { name: 'Storage & Organizers', query: 'storage-organizers' },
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
  'barbers': { name: 'Barber Shops', query: 'barbers' },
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
  'construction-consult': { name: 'Construction', query: 'construction-consult' },
  'tax-clearance': { name: 'Tax Clearance', query: 'tax-clearance' },
};

export const serviceSubCategories: Record<string, SubCategory> = {
  'hospitals-clinics': { name: 'Hospitals & Clinics', query: 'hospitals-clinics' },
  'pharmacies-delivery': { name: 'Pharmacies / Delivery', query: 'pharmacies-delivery' },
  'fitness-gyms': { name: 'Fitness & Gyms', query: 'fitness-gyms' },
  'banking-payments': { name: 'Banking & Payments', query: 'banking-payments' },
  'loans-credit': { name: 'Loans & Credit', query: 'loans-credit' },
  'investment-options': { name: 'Investment Options', query: 'investment-options' },
  'insurance-providers': { name: 'Insurance Providers', query: 'insurance-providers' },
  'auditing-services': { name: 'Auditing Services', query: 'auditing-services' },
  'marketing-advertising': { name: 'Marketing & Advertising', query: 'marketing-advertising' },
  'it-software': { name: 'IT & Software', query: 'it-software' },
  'hr-recruitment': { name: 'HR & Recruitment', query: 'hr-recruitment' },
  'education-training': { name: 'Education & Training', query: 'education-training' },
  'business-registration': { name: 'Business Registration', query: 'business-registration' },
  'consulting-services': { name: 'Consulting Services', query: 'consulting-services' },
  'ngos-community': { name: 'NGOs & Community', query: 'ngos-community' },
  'religious-services': { name: 'Religious Services', query: 'religious-services' },
  'government-services': { name: 'Government Services', query: 'government-services' },
  'security-guards': { name: 'Security Guards', query: 'security-guards' },
  'cctv-surveillance': { name: 'CCTV & Surveillance', query: 'cctv-surveillance' },
  'event-planning': { name: 'Event Planning', query: 'event-planning' },
  'photo-video': { name: 'Photography & Videography', query: 'photo-video' },
  'djs-music': { name: 'DJs & Music', query: 'djs-music' },
  'catering-services': { name: 'Catering Services', query: 'catering-services' },
  'building-construction': { name: 'Building & Construction', query: 'building-construction' },
  'legal-services': { name: 'Legal Services', query: 'legal-services' },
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
      verificationStatus: 'new',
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
      verificationStatus: 'new',
    },
    imageUrls: [findImage('phone-2')],
    imageHints: [findImageHint('phone-2')],
    storage: '512GB',
    condition: 'New',
    status: 'available',
    color: 'Phantom Black',
    description: 'A powerhouse of a phone with a stunning display and versatile S Pen. Perfect for productivity and gaming.',
    postedAt: '2024-07-28T10:00:00Z',
    likes: 42,
  },
  {
    id: '15',
    category: 'Services',
    subCategory: 'marketing-advertising',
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
      verificationStatus: 'verified',
    },
    imageUrls: ['https://picsum.photos/seed/design1/800/600'],
    imageHints: ['design logo'],
    storage: 'Per Project',
    condition: 'New',
    status: 'available',
    color: 'N/A',
    description: 'Professional logo design, business cards, and full branding packages for startups and established businesses. Let\'s make your brand stand out!',
    postedAt: '2024-07-29T14:00:00Z',
    likes: 22,
  },
  {
    id: '18',
    category: 'Phone',
    subCategory: 'phone-repair',
    brand: 'Pro Fixers',
    model: 'Screen Replacement',
    price: 80000,
    currency: 'TZS',
    seller: {
      id: 'seller-1',
      name: 'Pro Fixers',
      location: 'Arusha',
      contact: '+255734567890',
      avatarUrl: findImage('user-1'),
      avatarHint: findImageHint('user-1'),
      verificationStatus: 'verified',
    },
    imageUrls: ['https://picsum.photos/seed/repair1/800/600'],
    imageHints: ['phone repair'],
    storage: 'All Models',
    condition: 'New',
    status: 'available',
    color: 'N/A',
    description: 'Cracked screen? We can fix it! Professional screen replacement for all major phone brands. Quick and reliable service.',
    postedAt: '2024-07-31T09:00:00Z',
    likes: 18,
  },
  {
    id: '19',
    category: 'Phone',
    subCategory: 'network-internet',
    brand: 'Vodacom',
    model: 'Monthly Internet Bundle',
    price: 25000,
    currency: 'TZS',
    seller: {
      id: 'seller-4',
      name: 'Data Kings',
      location: 'Dar es Salaam',
      contact: '+255745678901',
      avatarUrl: findImage('user-4'),
      avatarHint: findImageHint('user-4'),
      verificationStatus: 'unverified',
    },
    imageUrls: ['https://picsum.photos/seed/network1/800/600'],
    imageHints: ['internet tower'],
    storage: '30GB',
    condition: 'New',
    status: 'available',
    color: 'N/A',
    description: 'Get the best value monthly internet package with 30GB of data. Fast and reliable connection across the country.',
    postedAt: '2024-07-31T11:00:00Z',
    likes: 34,
  },
   {
    id: '20',
    category: 'PC',
    subCategory: 'pc-repair',
    brand: 'PC Clinic',
    model: 'Laptop & Desktop Repair',
    price: 50000,
    currency: 'TZS',
    seller: {
      id: 'seller-2',
      name: 'PC Clinic',
      location: 'Mwanza',
      contact: '+255723456789',
      avatarUrl: findImage('user-2'),
      avatarHint: findImageHint('user-2'),
      verificationStatus: 'new',
    },
    imageUrls: ['https://picsum.photos/seed/pcrepair/800/600'],
    imageHints: ['laptop repair'],
    storage: 'Diagnostics',
    condition: 'New',
    status: 'available',
    color: 'N/A',
    description: 'Hardware diagnostics, virus removal, and component upgrades for all PC and laptop brands. Starting from 50,000 TZS.',
    postedAt: '2024-07-31T12:00:00Z',
    likes: 12,
  },
  {
    id: '21',
    category: 'PC',
    subCategory: 'software-services',
    brand: 'Soft-Solutions',
    model: 'Windows & Office Installation',
    price: 40000,
    currency: 'TZS',
    seller: {
      id: 'seller-3',
      name: 'Soft-Solutions',
      location: 'Dar es Salaam',
      contact: '+255712345678',
      avatarUrl: findImage('user-3'),
      avatarHint: findImageHint('user-3'),
      verificationStatus: 'verified',
    },
    imageUrls: ['https://picsum.photos/seed/software/800/600'],
    imageHints: ['software code'],
    storage: 'All Versions',
    condition: 'New',
    status: 'available',
    color: 'N/A',
    description: 'Genuine Windows and Microsoft Office installation and troubleshooting services. Get your software running smoothly.',
    postedAt: '2024-07-31T13:00:00Z',
    likes: 28,
  },
  {
    id: '22',
    category: 'Gadget',
    subCategory: 'mobile-communication',
    brand: 'Generic',
    model: 'Phone Case',
    price: 15000,
    currency: 'TZS',
    seller: {
      id: 'seller-4',
      name: 'Fast Phones',
      location: 'Dar es Salaam',
      contact: '+255745678901',
      avatarUrl: findImage('user-4'),
      avatarHint: findImageHint('user-4'),
      verificationStatus: 'unverified',
    },
    imageUrls: ['https://picsum.photos/seed/gadget1/800/600'],
    imageHints: ['phone case'],
    storage: 'For iPhone 14',
    condition: 'New',
    status: 'available',
    color: 'Clear',
    description: 'A durable and clear phone case for the iPhone 14, protecting it from scratches and drops.',
    postedAt: '2024-07-31T15:00:00Z',
    likes: 5,
  },
  {
    id: '16',
    category: 'Services',
    subCategory: 'hospitals-clinics',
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
      verificationStatus: 'unverified',
    },
    imageUrls: ['https://picsum.photos/seed/hospital1/800/600'],
    imageHints: ['doctor stethoscope'],
    storage: 'Per Visit',
    condition: 'New',
    status: 'available',
    color: 'N/A',
    description: 'Comprehensive health check-ups and consultations with experienced doctors. Your health is our priority.',
    postedAt: '2024-07-28T11:00:00Z',
    likes: 15,
  },
  {
    id: '17',
    category: 'Services',
    subCategory: 'djs-music',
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
      verificationStatus: 'verified',
    },
    imageUrls: ['https://picsum.photos/seed/dj1/800/600'],
    imageHints: ['dj turntable'],
    storage: 'Per Event',
    condition: 'New',
    status: 'available',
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
      verificationStatus: 'verified',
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
  },
  {
    id: '10',
    category: 'Appliance',
    subCategory: 'fridges',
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
        verificationStatus: 'new',
    },
    imageUrls: ['https://picsum.photos/seed/appliance1/600/800'],
    imageHints: ['fridge appliance'],
    storage: '200L',
    condition: 'Used',
    status: 'available',
    color: 'Silver',
    description: 'Slightly used Hisense refrigerator, works perfectly. Great for a small family.',
    postedAt: '2024-07-20T11:00:00Z',
    likes: 8,
  },
  {
    id: '11',
    category: 'Furniture',
    subCategory: 'sofas-seating',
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
        verificationStatus: 'unverified',
    },
    imageUrls: ['https://picsum.photos/seed/furniture1/800/600'],
    imageHints: ['sofa furniture'],
    storage: '5-seater',
    condition: 'New',
    status: 'available',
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
      verificationStatus: 'verified',
    },
    imageUrls: [findImage('phone-3')],
    imageHints: [findImageHint('phone-3')],
    storage: '256GB',
    condition: 'Used',
    status: 'available',
    color: 'Space Black',
    description: 'Experience the dynamic island and an amazing camera system. The best iPhone experience you can get.',
    postedAt: '2024-07-27T10:00:00Z',
    likes: 55,
  },
  {
    id: '8',
    category: 'Gadget',
    subCategory: 'accessories-addons',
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
      verificationStatus: 'unverified',
    },
    imageUrls: [findImage('accessory-1')],
    imageHints: [findImageHint('accessory-1')],
    storage: '10000mAh',
    condition: 'New',
    status: 'available',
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
      verificationStatus: 'unverified',
    },
    imageUrls: [findImage('phone-4')],
    imageHints: [findImageHint('phone-4')],
    storage: '128GB',
    condition: 'New',
    status: 'available',
    color: 'Titan Black',
    description: 'Blazing fast performance and quick charging. A true flagship killer.',
    postedAt: '2024-07-26T10:00:00Z',
    likes: 31,
  },
  {
    id: '12',
    category: 'Clothes',
    subCategory: 'menswear',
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
        verificationStatus: 'verified',
    },
    imageUrls: ['https://picsum.photos/seed/clothes1/600/800'],
    imageHints: ['kitenge shirt'],
    storage: 'Large',
    condition: 'New',
    status: 'available',
    color: 'Multicolor',
    description: 'Vibrant and stylish Kitenge shirt for men. Perfect for special occasions.',
    postedAt: '2024-07-18T09:00:00Z',
    likes: 28,
  },
  {
    id: '13',
    category: 'Shoes',
    subCategory: 'mens-shoes',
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
        verificationStatus: 'verified',
    },
    imageUrls: ['https://picsum.photos/seed/shoes1/800/600'],
    imageHints: ['safari boots'],
    storage: 'Size 42',
    condition: 'New',
    status: 'available',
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
      verificationStatus: 'verified',
    },
    imageUrls: [findImage('phone-5')],
    imageHints: [findImageHint('phone-5')],
    storage: '256GB',
    condition: 'New',
    status: 'available',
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
      verificationStatus: 'new',
    },
    imageUrls: [findImage('laptop-2')],
    imageHints: [findImageHint('laptop-2')],
    storage: '1TB SSD',
    condition: 'Used',
    status: 'available',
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
      verificationStatus: 'verified',
    },
    imageUrls: [findImage('phone-6')],
    imageHints: [findImageHint('phone-6')],
    storage: '256GB',
    condition: 'Used',
    status: 'available',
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
