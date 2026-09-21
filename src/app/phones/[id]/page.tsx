import React, { Suspense } from 'react';
import { PhoneDetailClient } from './PhoneDetailClient';
import { products } from '@/lib/data';
import { events } from '@/lib/events-data';

/**
 * @fileOverview High-Fidelity Marketplace Detail Entry Node.
 * Hardened: Defines all static parameters to ensure pre-rendering of diverse trade nodes.
 */

export const dynamic = 'force-static';

export async function generateStaticParams() {
  const productIds = products.map(p => ({ id: p.id }));
  const eventIds = events.map(e => ({ id: e.id }));
  
  const sandboxIds = [
    { id: 'item_steel_001' },
    { id: 'item_cat_d8' },
    { id: 'item_mac_002' },
    { id: 'item_isuzu_tipper' },
    { id: 'item_office_003' },
    { id: 'evt-1' },
    { id: 'evt-2' },
    { id: 'evt-3' },
    { id: 'evt-4' }
  ];
  
  // Combine all coordinates for the static export pulse
  const allParams = [...productIds, ...eventIds, ...sandboxIds];
  
  return allParams.map(p => ({ id: p.id }));
}

export default async function PhoneDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  
  return (
    <Suspense fallback={
        <div className="h-screen flex items-center justify-center bg-background">
            <div className="h-8 w-8 animate-spin border-4 border-primary border-t-transparent rounded-full" />
        </div>
    }>
        <PhoneDetailClient params={{ id }} />
    </Suspense>
  );
}
