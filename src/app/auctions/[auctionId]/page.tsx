import React, { Suspense } from 'react';
import { AuctionDetailClient } from './AuctionDetailClient';
import { Loader2 } from 'lucide-react';

/**
 * @fileOverview High-Fidelity Auction Detail Entry Node (Server).
 */

export const dynamic = 'force-static';

export async function generateStaticParams() {
  return [
    { auctionId: 'auction-1' },
    { auctionId: 'auction-2' },
    { auctionId: 'auction-3' }
  ];
}

interface PageProps {
    params: Promise<{ auctionId: string }>;
}

export default async function AuctionPage({ params }: PageProps) {
  const { auctionId } = await params;
  
  return (
    <Suspense fallback={
        <div className="h-screen flex items-center justify-center bg-background">
            <Loader2 className="h-10 w-10 animate-spin text-primary opacity-20" />
        </div>
    }>
        <AuctionDetailClient params={{ auctionId }} />
    </Suspense>
  );
}
