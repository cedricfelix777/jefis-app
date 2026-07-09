import React from 'react';
import { CategoryGroupClient } from './CategoryGroupClient';

/**
 * @fileOverview High-Fidelity Category Group Entry Node.
 * Separates build-time static generation from client-side real-time hydration.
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
  const resolvedParams = await params;
  return <CategoryGroupClient params={resolvedParams} />;
}
