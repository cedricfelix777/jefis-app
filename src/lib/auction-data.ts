export type Auction = {
  id: string;
  title: string;
  product_image: string;
  current_bid: number;
  highest_bidder_id: string | null;
  timer_end: number;
  created_by: string;
};

const now = Date.now();

export const auctions: Auction[] = [
  {
    id: 'auction-1',
    title: 'Vintage Leather Jacket',
    product_image: 'https://picsum.photos/seed/jacket1/800/600',
    current_bid: 75000,
    highest_bidder_id: 'seller-2',
    timer_end: now + 1000 * 60 * 60 * 2, // 2 hours from now
    created_by: 'seller-1',
  },
  {
    id: 'auction-2',
    title: 'Antique Pocket Watch',
    product_image: 'https://picsum.photos/seed/watch1/800/600',
    current_bid: 250000,
    highest_bidder_id: 'seller-3',
    timer_end: now + 1000 * 60 * 60 * 24, // 1 day from now
    created_by: 'seller-2',
  },
  {
    id: 'auction-3',
    title: 'Original Abstract Painting',
    product_image: 'https://picsum.photos/seed/painting1/800/600',
    current_bid: 120000,
    highest_bidder_id: 'seller-1',
    timer_end: now + 1000 * 60 * 30, // 30 minutes from now
    created_by: 'seller-4',
  },
];
