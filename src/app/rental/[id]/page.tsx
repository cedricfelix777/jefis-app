import React, { Suspense } from 'react';
import { RentalDetailClient } from './RentalDetailClient';

/**
 * @fileOverview High-Fidelity Rental Detail Entry Node.
 * Hardened: Defined fallback static params for build-time safety.
 */

export function generateStaticParams() {
  return [{ id: 'r1' }];
}

interface PageProps {
    params: Promise<{ id: string }>;
}

export default async function RentalDetailPage({ params }: PageProps) {
  const { id } = await params;
  
  return (
    <Suspense fallback={<div className="h-screen flex items-center justify-center bg-background"><div className="h-8 w-8 animate-spin border-4 border-primary border-t-transparent rounded-full" /></div>}>
        <RentalDetailClient params={{ id }} />
    </Suspense>
  );
}
