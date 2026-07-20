import React, { Suspense } from 'react';
import { PhoneDetailClient } from './PhoneDetailClient';

/**
 * @fileOverview High-Fidelity Phone Detail Entry Node.
 * Strictly compliant with Next.js 15 asynchronous routing architecture.
 */

export function generateStaticParams() {
  // Mobile Deployment Protocol: Provide initial coordinate for build engine
  return [{ id: 'p1' }];
}

export default async function PhoneDetailPage({ params }: { params: Promise<{ id: string }> }) {
  // Next.js 15 Enforced: Explicitly await the params Promise to ensure stable coordinate resolution.
  const resolvedParams = await params;
  
  return (
    <Suspense fallback={<div className="h-screen flex items-center justify-center bg-background"><div className="h-8 w-8 animate-spin border-4 border-primary border-t-transparent rounded-full" /></div>}>
        <PhoneDetailClient params={resolvedParams} />
    </Suspense>
  );
}
