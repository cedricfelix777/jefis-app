import React, { Suspense } from 'react';
import { PhoneDetailClient } from './PhoneDetailClient';

/**
 * @fileOverview High-Fidelity Phone Detail Entry Node.
 * Hardened: Declarative async params unwrapping for Next.js 15.
 */

export function generateStaticParams() {
  return [{ id: 'p1' }];
}

export default async function PhoneDetailPage({ params }: { params: Promise<{ id: string }> }) {
  // Next.js 15: params is a Promise in Server Components
  const { id } = await params;
  
  return (
    <Suspense fallback={<div className="h-screen flex items-center justify-center bg-background"><div className="h-8 w-8 animate-spin border-4 border-primary border-t-transparent rounded-full" /></div>}>
        <PhoneDetailClient params={{ id }} />
    </Suspense>
  );
}