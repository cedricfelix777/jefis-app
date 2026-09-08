import React, { Suspense } from 'react';
import { PhoneDetailClient } from './PhoneDetailClient';
import { products } from '@/lib/data';
import { events } from '@/lib/events-data';

/**
 * @fileOverview High-Fidelity Phone Detail Entry Node.
 * Hardened: Defines all static parameters to ensure pre-rendering of all staging nodes.
 */

export async function generateStaticParams() {
  // Static Export Protocol: Explicitly map all possible coordinate IDs
  const productIds = products.map(p => ({ id: p.id }));
  const eventIds = events.map(e => ({ id: e.id }));
  
  // High-Fidelity Sandbox IDs from 2026 Blueprint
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
  
  return [
    ...productIds, 
    ...eventIds,
    ...sandboxIds
  ];
}

interface PageProps {
    params: Promise<{ id: string }>;
}

export default async function PhoneDetailPage({ params }: PageProps) {
  const { id } = await params;
  
  return (
    <Suspense fallback={<div className="h-screen flex items-center justify-center bg-background"><div className="h-8 w-8 animate-spin border-4 border-primary border-t-transparent rounded-full" /></div>}>
        <PhoneDetailClient params={{ id }} />
    </Suspense>
  );
}
