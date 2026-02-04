'use client';

import { AuctionCard } from '@/components/auction-card';
import { auctions } from '@/lib/auction-data';

export default function AuctionsPage() {
  return (
    <div className="container max-w-7xl mx-auto py-12 px-4 pb-24">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-4xl font-headline font-bold text-primary">
          Live Auctions
        </h1>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {auctions.map(auction => (
          <AuctionCard key={auction.id} auction={auction} />
        ))}
      </div>
    </div>
  );
}
