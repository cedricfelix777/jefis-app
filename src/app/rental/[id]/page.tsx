import React, { Suspense } from 'react';
import { RentalDetailClient } from './RentalDetailClient';

/**
 * @fileOverview High-Fidelity Rental Detail Entry Node.
 * Strictly compliant with Next.js 15 asynchronous routing architecture.
 */

export function generateStaticParams() {
  // Mobile Deployment Protocol: Define fallback coordinate
  return [{ id: 'r1' }];
}

export default async function RentalDetailPage({ params }: { params: Promise<{ id: string }> }) {
  // Explicitly await the params Promise to ensure stable coordinate resolution
  const resolvedParams = await params;
  
  return (
    <Suspense fallback={<div className="h-screen flex items-center justify-center bg-background"><div className="h-8 w-8 animate-spin border-4 border-primary border-t-transparent rounded-full" /></div>}>
        <RentalDetailClient params={resolvedParams} />
    </Suspense>
  );
}
