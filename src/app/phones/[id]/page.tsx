import React, { Suspense } from 'react';
import { PhoneDetailClient } from './PhoneDetailClient';

/**
 * @fileOverview High-Fidelity Phone Detail Entry Node.
 * Hardened: Strictly awaiting params Promise for Next.js 15 App Router.
 */

export function generateStaticParams() {
  return [{ id: 'p1' }];
}

interface PageProps {
    params: Promise<{ id: string }>;
}

export default async function PhoneDetailPage({ params }: PageProps) {
  // Next.js 15: params is a Promise in Server Components
  const { id } = await params;
  
  return (
    <Suspense fallback={<div className="h-screen flex items-center justify-center bg-background"><div className="h-8 w-8 animate-spin border-4 border-primary border-t-transparent rounded-full" /></div>}>
        <PhoneDetailClient params={{ id }} />
    </Suspense>
  );
}
