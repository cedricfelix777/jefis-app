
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
  category: 'Phone' | 'Laptop' | 'Accessory' | 'Appliance' | 'Furniture' | 'Clothes' | 'Shoes' | 'Hardware' | 'PC' | 'Gadget' | 'Cars and Motors' | 'Services' | 'Construction' | 'Decoratives' | 'Stays & Eats' | 'Consulting' | 'Events';
  subCategory?: string;
  brand: string;
  model: string;
  price: number;
  currency: string;
  userId?: string;
  seller: Seller;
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

export const products: Product[] = [
  // PHONES (1-5)
  {
    id: 'p1',
    category: 'Phone',
    brand: 'Apple',
    model: 'iPhone 15 Pro Max',
    price: 3200000,
    currency: 'TZS',
    seller: { id: 's1', displayName: 'Apple Center TZ', location: 'Dar es Salaam', contact: '071', avatarUrl: findImage('user-1'), avatarHint: 'man', verifiedStatus: true, averageRating: 4.8, reviewCount: 200, totalSales: 500, joinedAt: '2022-01-01' },
    imageUrls: ['https://picsum.photos/seed/iphone15/800/600'],
    imageHints: ['iphone 15'],
    storage: '256GB',
    condition: 'New',
    status: 'available',
    color: 'Natural Titanium',
    description: 'The latest flagship from Apple with Titanium body and A17 Pro chip. Sealed in box with full warranty.',
    postedAt: '2024-08-01T10:00:00Z',
    likes: 150,
  },
  {
    id: 'p2',
    category: 'Phone',
    brand: 'Samsung',
    model: 'Galaxy S24 Ultra',
    price: 2800000,
    currency: 'TZS',
    seller: { id: 's2', displayName: 'Samsung Mwanza', location: 'Mwanza', contact: '072', avatarUrl: findImage('user-2'), avatarHint: 'woman', verifiedStatus: true, averageRating: 4.7, reviewCount: 150, totalSales: 300, joinedAt: '2023-05-10' },
    imageUrls: ['https://picsum.photos/seed/s24/800/600'],
    imageHints: ['samsung s24'],
    storage: '512GB',
    condition: 'New',
    status: 'available',
    color: 'Titanium Gray',
    description: 'Experience Galaxy AI with the new S24 Ultra. Includes S-Pen and 200MP camera.',
    postedAt: '2024-08-02T09:00:00Z',
    likes: 95,
  },
  {
    id: 'p3',
    category: 'Phone',
    brand: 'Google',
    model: 'Pixel 8 Pro',
    price: 1800000,
    currency: 'TZS',
    seller: { id: 's3', displayName: 'Gadget World', location: 'Arusha', contact: '073', avatarUrl: findImage('user-3'), avatarHint: 'man', verifiedStatus: false, averageRating: 4.5, reviewCount: 80, totalSales: 120, joinedAt: '2024-01-15' },
    imageUrls: ['https://picsum.photos/seed/pixel8/800/600'],
    imageHints: ['pixel 8 pro'],
    storage: '128GB',
    condition: 'Used',
    status: 'available',
    color: 'Bay',
    description: 'Clean used Pixel 8 Pro. Incredible camera performance and pure Android experience.',
    postedAt: '2024-08-03T14:30:00Z',
    likes: 45,
  },
  {
    id: 'p4',
    category: 'Phone',
    brand: 'Xiaomi',
    model: 'Redmi Note 13 Pro',
    price: 850000,
    currency: 'TZS',
    seller: { id: 's4', displayName: 'Smart Hub', location: 'Dodoma', contact: '074', avatarUrl: findImage('user-4'), avatarHint: 'woman', verifiedStatus: true, averageRating: 4.9, reviewCount: 300, totalSales: 1000, joinedAt: '2021-12-01' },
    imageUrls: ['https://picsum.photos/seed/redmi13/800/600'],
    imageHints: ['xiaomi phone'],
    storage: '256GB',
    condition: 'New',
    status: 'available',
    color: 'Midnight Black',
    description: 'High value for money with 200MP camera and fast charging.',
    postedAt: '2024-08-04T11:00:00Z',
    likes: 210,
  },
  {
    id: 'p5',
    category: 'Phone',
    brand: 'Infinix',
    model: 'Zero 30 5G',
    price: 650000,
    currency: 'TZS',
    seller: { id: 's5', displayName: 'Tech Zone', location: 'Zanzibar', contact: '075', avatarUrl: findImage('user-1'), avatarHint: 'man', verifiedStatus: false, averageRating: 4.2, reviewCount: 40, totalSales: 80, joinedAt: '2024-03-20' },
    imageUrls: ['https://picsum.photos/seed/infinix/800/600'],
    imageHints: ['infinix zero'],
    storage: '256GB',
    condition: 'New',
    status: 'available',
    color: 'Golden Hour',
    description: 'Perfect for content creators with 4K 60fps vlog camera.',
    postedAt: '2024-08-05T08:00:00Z',
    likes: 60,
  },

  // CARS & MOTORS (6-10)
  {
    id: 'c1',
    category: 'Cars and Motors',
    brand: 'Toyota',
    model: 'Vanguard',
    price: 45000000,
    currency: 'TZS',
    seller: { id: 's6', displayName: 'Mwanza Motors', location: 'Mwanza', contact: '076', avatarUrl: findImage('user-2'), avatarHint: 'woman', verifiedStatus: true, averageRating: 4.8, reviewCount: 50, totalSales: 40, joinedAt: '2020-01-01' },
    imageUrls: ['https://picsum.photos/seed/vanguard/800/600'],
    imageHints: ['toyota vanguard'],
    storage: '2.4L Engine',
    condition: 'Used',
    status: 'available',
    color: 'Silver',
    description: 'Clean import from Japan, 7-seater, low mileage. Great family SUV.',
    postedAt: '2024-08-01T12:00:00Z',
    likes: 88,
  },
  {
    id: 'c2',
    category: 'Cars and Motors',
    brand: 'Range Rover',
    model: 'Vogue',
    price: 150000,
    currency: 'USD',
    seller: { id: 's7', displayName: 'Luxury Rides', location: 'Dar es Salaam', contact: '077', avatarUrl: findImage('user-3'), avatarHint: 'man', verifiedStatus: true, averageRating: 5.0, reviewCount: 20, totalSales: 15, joinedAt: '2021-06-15' },
    imageUrls: ['https://picsum.photos/seed/rangerover/800/600'],
    imageHints: ['range rover'],
    storage: '5.0L V8',
    condition: 'New',
    status: 'available',
    color: 'Santorini Black',
    description: 'The pinnacle of luxury and performance. Available for immediate delivery.',
    postedAt: '2024-08-02T15:00:00Z',
    likes: 320,
  },
  {
    id: 'c3',
    category: 'Cars and Motors',
    brand: 'Suzuki',
    model: 'Carry Pickup',
    price: 12000000,
    currency: 'TZS',
    seller: { id: 's8', displayName: 'Dodoma Trucks', location: 'Dodoma', contact: '078', avatarUrl: findImage('user-4'), avatarHint: 'woman', verifiedStatus: false, averageRating: 4.4, reviewCount: 35, totalSales: 60, joinedAt: '2023-08-01' },
    imageUrls: ['https://picsum.photos/seed/carry/800/600'],
    imageHints: ['suzuki carry'],
    storage: '660cc',
    condition: 'Used',
    status: 'available',
    color: 'White',
    description: 'Reliable workhorse for business deliveries. Economical and easy to maintain.',
    postedAt: '2024-08-03T10:00:00Z',
    likes: 42,
  },
  {
    id: 'c4',
    category: 'Cars and Motors',
    brand: 'Honda',
    model: 'CBR600RR',
    price: 15000000,
    currency: 'TZS',
    seller: { id: 's9', displayName: 'Moto Arusha', location: 'Arusha', contact: '079', avatarUrl: findImage('user-1'), avatarHint: 'man', verifiedStatus: true, averageRating: 4.6, reviewCount: 25, totalSales: 30, joinedAt: '2022-11-11' },
    imageUrls: ['https://picsum.photos/seed/cbr/800/600'],
    imageHints: ['honda cbr'],
    storage: '600cc Sport',
    condition: 'Used',
    status: 'available',
    color: 'Red/Black',
    description: 'Super sport bike in excellent condition. Akrapovic exhaust included.',
    postedAt: '2024-08-04T16:00:00Z',
    likes: 110,
  },
  {
    id: 'c5',
    category: 'Cars and Motors',
    brand: 'Tesla',
    model: 'Model 3',
    price: 45000,
    currency: 'USD',
    seller: { id: 's10', displayName: 'EV Solutions', location: 'London', contact: '080', avatarUrl: findImage('user-2'), avatarHint: 'woman', verifiedStatus: true, averageRating: 4.9, reviewCount: 15, totalSales: 10, joinedAt: '2023-01-01' },
    imageUrls: ['https://picsum.photos/seed/tesla/800/600'],
    imageHints: ['tesla model 3'],
    storage: 'Electric',
    condition: 'New',
    status: 'available',
    color: 'Pearl White',
    description: 'High-tech electric car with autopilot features. Experience the future of driving.',
    postedAt: '2024-08-05T13:00:00Z',
    likes: 540,
  },

  // PCs & LAPTOPS (11-15)
  {
    id: 'pc1',
    category: 'PC',
    brand: 'Apple',
    model: 'MacBook Pro M3',
    price: 5500000,
    currency: 'TZS',
    seller: { id: 's1', displayName: 'Apple Center TZ', location: 'Dar es Salaam', contact: '071', avatarUrl: findImage('user-1'), avatarHint: 'man', verifiedStatus: true, averageRating: 4.8, reviewCount: 200, totalSales: 500, joinedAt: '2022-01-01' },
    imageUrls: ['https://picsum.photos/seed/macbookm3/800/600'],
    imageHints: ['macbook pro'],
    storage: '512GB SSD / 16GB RAM',
    condition: 'New',
    status: 'available',
    color: 'Space Black',
    description: 'The most powerful MacBook yet with the M3 chip. Ideal for pros.',
    postedAt: '2024-08-01T11:00:00Z',
    likes: 180,
  },
  {
    id: 'pc2',
    category: 'PC',
    brand: 'Dell',
    model: 'XPS 15',
    price: 4800000,
    currency: 'TZS',
    seller: { id: 's3', displayName: 'Gadget World', location: 'Arusha', contact: '073', avatarUrl: findImage('user-3'), avatarHint: 'man', verifiedStatus: false, averageRating: 4.5, reviewCount: 80, totalSales: 120, joinedAt: '2024-01-15' },
    imageUrls: ['https://picsum.photos/seed/dellxps/800/600'],
    imageHints: ['dell xps 15'],
    storage: '1TB SSD / 32GB RAM',
    condition: 'New',
    status: 'available',
    color: 'Platinum Silver',
    description: 'InfinityEdge display and incredible build quality. A Windows beast.',
    postedAt: '2024-08-02T10:00:00Z',
    likes: 75,
  },
  {
    id: 'pc3',
    category: 'PC',
    brand: 'Lenovo',
    model: 'ThinkPad X1 Carbon',
    price: 3500000,
    currency: 'TZS',
    seller: { id: 's11', displayName: 'Business IT', location: 'Dodoma', contact: '081', avatarUrl: findImage('user-4'), avatarHint: 'woman', verifiedStatus: true, averageRating: 4.7, reviewCount: 120, totalSales: 250, joinedAt: '2022-05-01' },
    imageUrls: ['https://picsum.photos/seed/thinkpad/800/600'],
    imageHints: ['lenovo thinkpad'],
    storage: '512GB SSD',
    condition: 'Used',
    status: 'available',
    color: 'Black',
    description: 'Legendary keyboard and durability. Perfect for business travelers.',
    postedAt: '2024-08-03T13:00:00Z',
    likes: 55,
  },
  {
    id: 'pc4',
    category: 'PC',
    brand: 'ASUS',
    model: 'ROG Zephyrus G14',
    price: 1800,
    currency: 'USD',
    seller: { id: 's12', displayName: 'Gaming Hub', location: 'Nairobi', contact: '082', avatarUrl: findImage('user-1'), avatarHint: 'man', verifiedStatus: true, averageRating: 4.9, reviewCount: 60, totalSales: 100, joinedAt: '2023-03-10' },
    imageUrls: ['https://picsum.photos/seed/zephyrus/800/600'],
    imageHints: ['asus rog g14'],
    storage: 'RTX 4060 / 1TB',
    condition: 'New',
    status: 'available',
    color: 'Moonlight White',
    description: 'Compact 14-inch gaming laptop with massive power. AniMe Matrix display.',
    postedAt: '2024-08-04T18:00:00Z',
    likes: 290,
  },
  {
    id: 'pc5',
    category: 'PC',
    brand: 'HP',
    model: 'Spectre x360',
    price: 3800000,
    currency: 'TZS',
    seller: { id: 's13', displayName: 'PC Plaza', location: 'Dar es Salaam', contact: '083', avatarUrl: findImage('user-2'), avatarHint: 'woman', verifiedStatus: false, averageRating: 4.3, reviewCount: 45, totalSales: 70, joinedAt: '2023-09-01' },
    imageUrls: ['https://picsum.photos/seed/spectre/800/600'],
    imageHints: ['hp spectre x360'],
    storage: '512GB SSD',
    condition: 'Used',
    status: 'available',
    color: 'Nightfall Black',
    description: 'Convertible 2-in-1 laptop with stunning OLED screen. Includes pen.',
    postedAt: '2024-08-05T15:00:00Z',
    likes: 82,
  },

  // GADGETS (16-20)
  {
    id: 'g1',
    category: 'Gadget',
    brand: 'DJI',
    model: 'Mini 4 Pro',
    price: 3500000,
    currency: 'TZS',
    seller: { id: 's14', displayName: 'Drone Center', location: 'Arusha', contact: '084', avatarUrl: findImage('user-3'), avatarHint: 'man', verifiedStatus: true, averageRating: 4.8, reviewCount: 30, totalSales: 45, joinedAt: '2023-02-22' },
    imageUrls: ['https://picsum.photos/seed/djimini/800/600'],
    imageHints: ['dji mini 4'],
    storage: 'No Storage',
    condition: 'New',
    status: 'available',
    color: 'Gray',
    description: 'Under 249g drone with 4K HDR video. ActiveTrack 360 and omni-sensing.',
    postedAt: '2024-08-01T16:00:00Z',
    likes: 145,
  },
  {
    id: 'g2',
    category: 'Gadget',
    brand: 'Sony',
    model: 'WH-1000XM5',
    price: 950000,
    currency: 'TZS',
    seller: { id: 's3', displayName: 'Gadget World', location: 'Arusha', contact: '073', avatarUrl: findImage('user-3'), avatarHint: 'man', verifiedStatus: false, averageRating: 4.5, reviewCount: 80, totalSales: 120, joinedAt: '2024-01-15' },
    imageUrls: ['https://picsum.photos/seed/sonyxm5/800/600'],
    imageHints: ['sony xm5'],
    storage: 'Bluetooth',
    condition: 'New',
    status: 'available',
    color: 'Silver',
    description: 'Industry-leading noise canceling headphones. 30 hours battery life.',
    postedAt: '2024-08-02T11:00:00Z',
    likes: 88,
  },
  {
    id: 'g3',
    category: 'Gadget',
    brand: 'Meta',
    model: 'Quest 3',
    price: 1600000,
    currency: 'TZS',
    seller: { id: 's15', displayName: 'VR Zone', location: 'Dar es Salaam', contact: '085', avatarUrl: findImage('user-4'), avatarHint: 'woman', verifiedStatus: true, averageRating: 4.7, reviewCount: 20, totalSales: 35, joinedAt: '2023-11-01' },
    imageUrls: ['https://picsum.photos/seed/quest3/800/600'],
    imageHints: ['meta quest 3'],
    storage: '128GB',
    condition: 'New',
    status: 'available',
    color: 'White',
    description: 'The newest VR headset for immersive gaming and experiences.',
    postedAt: '2024-08-03T17:00:00Z',
    likes: 125,
  },
  {
    id: 'g4',
    category: 'Gadget',
    brand: 'Apple',
    model: 'Watch Ultra 2',
    price: 2200000,
    currency: 'TZS',
    seller: { id: 's1', displayName: 'Apple Center TZ', location: 'Dar es Salaam', contact: '071', avatarUrl: findImage('user-1'), avatarHint: 'man', verifiedStatus: true, averageRating: 4.8, reviewCount: 200, totalSales: 500, joinedAt: '2022-01-01' },
    imageUrls: ['https://picsum.photos/seed/watchultra/800/600'],
    imageHints: ['apple watch ultra'],
    storage: 'LTE',
    condition: 'New',
    status: 'available',
    color: 'Titanium',
    description: 'The ultimate sports watch. Rugged titanium design and 3000 nits display.',
    postedAt: '2024-08-04T09:00:00Z',
    likes: 310,
  },
  {
    id: 'g5',
    category: 'Gadget',
    brand: 'Fujifilm',
    model: 'Instax Mini 12',
    price: 350000,
    currency: 'TZS',
    seller: { id: 's16', displayName: 'Photo Shop', location: 'Tokyo', contact: '086', avatarUrl: findImage('user-2'), avatarHint: 'woman', verifiedStatus: true, averageRating: 4.9, reviewCount: 1500, totalSales: 5000, joinedAt: '2019-01-01' },
    imageUrls: ['https://picsum.photos/seed/instax/800/600'],
    imageHints: ['instax mini'],
    storage: 'Instant Film',
    condition: 'New',
    status: 'available',
    color: 'Mint Green',
    description: 'Fun instant camera for capturing memories on the go. Perfect for parties.',
    postedAt: '2024-08-05T10:00:00Z',
    likes: 420,
  },

  // CONSTRUCTION (21-25)
  {
    id: 'con1',
    category: 'Construction',
    brand: 'Twiga',
    model: 'Cement Bags 50kg',
    price: 35000,
    currency: 'TZS',
    seller: { id: 's17', displayName: 'Builders Mart', location: 'Dar es Salaam', contact: '087', avatarUrl: findImage('user-3'), avatarHint: 'man', verifiedStatus: true, averageRating: 4.5, reviewCount: 100, totalSales: 2000, joinedAt: '2021-01-01' },
    imageUrls: ['https://picsum.photos/seed/cement/800/600'],
    imageHints: ['cement bags'],
    storage: '50kg',
    condition: 'New',
    status: 'available',
    color: 'Gray',
    description: 'High quality Twiga cement for all building projects. Bulk orders available.',
    postedAt: '2024-08-01T08:00:00Z',
    likes: 12,
  },
  {
    id: 'con2',
    category: 'Construction',
    brand: 'Steel Co',
    model: 'Iron Rods (Steel) Bundle',
    price: 120000,
    currency: 'TZS',
    seller: { id: 's18', displayName: 'Hardware Hub', location: 'Arusha', contact: '088', avatarUrl: findImage('user-4'), avatarHint: 'woman', verifiedStatus: false, averageRating: 4.2, reviewCount: 50, totalSales: 150, joinedAt: '2023-04-01' },
    imageUrls: ['https://picsum.photos/seed/steel/800/600'],
    imageHints: ['steel rods'],
    storage: '12mm / 12m',
    condition: 'New',
    status: 'available',
    color: 'Rust Brown',
    description: 'Durable steel rods for structural reinforcement. Standard 12m length.',
    postedAt: '2024-08-02T14:00:00Z',
    likes: 8,
  },

  // DECORATIVES (26-30)
  {
    id: 'dec1',
    category: 'Decoratives',
    brand: 'Artisans',
    model: 'Wall Art Canvas Set',
    price: 45000,
    currency: 'TZS',
    seller: { id: 's19', displayName: 'Decor Palace', location: 'Kigali', contact: '089', avatarUrl: findImage('user-1'), avatarHint: 'man', verifiedStatus: true, averageRating: 4.9, reviewCount: 200, totalSales: 400, joinedAt: '2022-10-01' },
    imageUrls: ['https://picsum.photos/seed/wallart/800/600'],
    imageHints: ['wall art'],
    storage: '3 Panels',
    condition: 'New',
    status: 'available',
    color: 'Multicolor',
    description: 'Hand-painted canvas set for your living room. Modern abstract style.',
    postedAt: '2024-08-01T15:00:00Z',
    likes: 65,
  },
  {
    id: 'dec2',
    category: 'Decoratives',
    brand: 'Lumina',
    model: 'LED String Lights',
    price: 28000,
    currency: 'TZS',
    seller: { id: 's20', displayName: 'Gift World', location: 'Sao Paulo', contact: '090', avatarUrl: findImage('user-2'), avatarHint: 'woman', verifiedStatus: false, averageRating: 4.4, reviewCount: 150, totalSales: 300, joinedAt: '2023-12-01' },
    imageUrls: ['https://picsum.photos/seed/ledlights/800/600'],
    imageHints: ['led lights'],
    storage: '10m',
    condition: 'New',
    status: 'available',
    color: 'Warm White',
    description: 'Decorative lights for indoor or outdoor use. Waterproof and durable.',
    postedAt: '2024-08-02T09:00:00Z',
    likes: 42,
  },

  // STAYS & EATS (31-35)
  {
    id: 'stay1',
    category: 'Stays & Eats',
    brand: 'Airbnb',
    model: 'Studio Flat Dar',
    price: 150000,
    currency: 'TZS',
    seller: { id: 's21', displayName: 'Host Grace', location: 'Dar es Salaam', contact: '091', avatarUrl: findImage('user-3'), avatarHint: 'man', verifiedStatus: true, averageRating: 4.9, reviewCount: 45, totalSales: 120, joinedAt: '2023-01-10' },
    imageUrls: ['https://picsum.photos/seed/flat/800/600'],
    imageHints: ['studio flat'],
    storage: 'Per Night',
    condition: 'New',
    status: 'available',
    color: 'Modern',
    description: 'Fully furnished studio flat in Masaki. Wi-Fi, AC, and pool access included.',
    postedAt: '2024-08-01T17:00:00Z',
    likes: 95,
  },
  {
    id: 'eat1',
    category: 'Stays & Eats',
    brand: 'Gourmet',
    model: 'Restaurant Catering Service',
    price: 500000,
    currency: 'TZS',
    seller: { id: 's22', displayName: 'Top Chefs', location: 'Nairobi', contact: '092', avatarUrl: findImage('user-4'), avatarHint: 'woman', verifiedStatus: true, averageRating: 4.8, reviewCount: 60, totalSales: 200, joinedAt: '2022-03-15' },
    imageUrls: ['https://picsum.photos/seed/catering/800/600'],
    imageHints: ['catering food'],
    storage: 'Min 50 People',
    condition: 'New',
    status: 'available',
    color: 'Exotic',
    description: 'Professional catering for weddings and corporate events. Custom menu available.',
    postedAt: '2024-08-02T13:00:00Z',
    likes: 54,
  },

  // CONSULTING (36-40)
  {
    id: 'con1_serv',
    category: 'Consulting',
    brand: 'Advisors',
    model: 'Tax Consultant Services',
    price: 200000,
    currency: 'TZS',
    seller: { id: 's23', displayName: 'Tax Pros', location: 'Dar es Salaam', contact: '093', avatarUrl: findImage('user-1'), avatarHint: 'man', verifiedStatus: true, averageRating: 4.7, reviewCount: 30, totalSales: 80, joinedAt: '2023-05-01' },
    imageUrls: ['https://picsum.photos/seed/tax/800/600'],
    imageHints: ['tax consulting'],
    storage: 'Fixed Fee',
    condition: 'New',
    status: 'available',
    color: 'Professional',
    description: 'Expert tax planning and filing for individuals and small businesses.',
    postedAt: '2024-08-01T09:00:00Z',
    likes: 22,
  },
  {
    id: 'con2_serv',
    category: 'Consulting',
    brand: 'Strategists',
    model: 'Business Plan Writing',
    price: 150000,
    currency: 'TZS',
    seller: { id: 's24', displayName: 'Growth Hub', location: 'Beijing', contact: '094', avatarUrl: findImage('user-2'), avatarHint: 'woman', verifiedStatus: true, averageRating: 5.0, reviewCount: 15, totalSales: 25, joinedAt: '2024-01-01' },
    imageUrls: ['https://picsum.photos/seed/bizplan/800/600'],
    imageHints: ['business plan'],
    storage: 'Per Document',
    condition: 'New',
    status: 'available',
    color: 'Strategic',
    description: 'Professional business plans for startups and funding applications. Market research included.',
    postedAt: '2024-08-02T11:00:00Z',
    likes: 38,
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
