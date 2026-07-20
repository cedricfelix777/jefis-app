import React, { Suspense } from 'react';
import { CategoryGroupClient } from './CategoryGroupClient';

/**
 * @fileOverview High-Fidelity Category Group Entry Node.
 * Refined with Suspense boundary for Next.js 15 Static Export safety.
 */

export function generateStaticParams() {
  return [
    { categorySlug: 'electronics-motors' },
    { categorySlug: 'fashion-home' },
    { categorySlug: 'trade-services' },
    { categorySlug: 'life-events' }
  ];
}

export default async function CategoryGroupPage({ params }: { params: Promise<{ categorySlug: string }> }) {
  // Enforce Next.js 15 Async Parameter resolution
  const resolvedParams = await params;
  
  return (
    <Suspense fallback={<div className="container py-32 flex justify-center"><div className="h-12 w-12 animate-spin border-4 border-primary border-t-transparent rounded-full" /></div>}>
        <CategoryGroupClient params={resolvedParams} />
    </Suspense>
  );
}
