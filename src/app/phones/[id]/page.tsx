import React, { Suspense } from 'react';
import { PhoneDetailClient } from './PhoneDetailClient';
import { products } from '@/lib/data';
import { events } from '@/lib/events-data';

/**
 * @fileOverview High-Fidelity Phone Detail Entry Node.
 * Hardened: Defining all static parameters to prevent build errors during 'output: export'.
 */

export async function generateStaticParams() {
  // Static Export Protocol: Map all known IDs from the ecosystem data libraries
  const productIds = products.map(p => ({ id: p.id }));
  const eventIds = events.map(e => ({ id: e.id }));
  
  // Combine all coordinates for pre-rendering
  return [...productIds, ...eventIds];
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
