import React, { Suspense } from 'react';
import { RentalDetailClient } from './RentalDetailClient';

/**
 * @fileOverview High-Fidelity Rental Detail Entry Node.
 * Strictly compliant with Next.js 15 asynchronous routing architecture.
 */

export function generateStaticParams() {
  return [{ id: 'r1' }];
}

interface PageProps {
    params: Promise<{ id: string }>;
}

export default async function RentalDetailPage({ params }: PageProps) {
  // Next.js 15 Enforced: Explicitly await params before passing to client hydration.
  const { id } = await params;
  
  return (
    <Suspense fallback={<div className="h-screen flex items-center justify-center bg-background"><div className="h-8 w-8 animate-spin border-4 border-primary border-t-transparent rounded-full" /></div>}>
        <RentalDetailClient params={{ id }} />
    </Suspense>
  );
}
