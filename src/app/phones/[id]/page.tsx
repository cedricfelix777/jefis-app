import React, { Suspense } from 'react';
import { PhoneDetailClient } from './PhoneDetailClient';
import { products } from '@/lib/data';
import { events } from '@/lib/events-data';

/**
 * @fileOverview High-Fidelity Marketplace Detail Entry Node.
 * COMPLIANCE: Static Export requires generateStaticParams for dynamic ID resolution.
 */

export const dynamic = 'force-static';

export async function generateStaticParams() {
  const productIds = products.map(p => ({ id: p.id }));
  const eventIds = events.map(e => ({ id: e.id }));
  
  const stagingIds = [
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
  
  // Combine all known coordinates for pre-rendering
  const allParams = [...productIds, ...eventIds, ...stagingIds];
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
