import React from 'react';
import { PhoneDetailClient } from './PhoneDetailClient';

/**
 * @fileOverview High-Fidelity Phone Detail Entry Node.
 * Separates build-time static generation from client-side real-time hydration.
 */

export function generateStaticParams() {
  // Mobile Deployment Protocol: Provide initial coordinate for build engine
  return [{ id: 'p1' }];
}

export default async function PhoneDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = await params;
  return <PhoneDetailClient params={resolvedParams} />;
}
