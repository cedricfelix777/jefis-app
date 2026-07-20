import React from 'react';
import { ProfileClient } from './ProfileClient';

/**
 * @fileOverview High-Fidelity Member Identity Entry Node.
 * Strictly compliant with Next.js 15 asynchronous routing architecture.
 */

export function generateStaticParams() {
  // Mobile Deployment Protocol: Define fallback coordinate
  return [{ userId: 'current' }];
}

export default async function ProfilePage({ params }: { params: Promise<{ userId: string }> }) {
  // Next.js 15 Enforced: Explicitly await the params Promise to ensure stable coordinate resolution.
  const resolvedParams = await params;
  return <ProfileClient params={resolvedParams} />;
}
