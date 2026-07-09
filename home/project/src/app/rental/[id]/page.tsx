import React from 'react';
import { RentalDetailClient } from './RentalDetailClient';

/**
 * @fileOverview High-Fidelity Rental Detail Entry Node.
 * Separates build-time static generation from client-side real-time hydration.
 */

export function generateStaticParams() {
  // Mobile Deployment Protocol: Define fallback coordinate
  return [{ id: 'r1' }];
}

export default async function RentalDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = await params;
  return <RentalDetailClient params={resolvedParams} />;
}
