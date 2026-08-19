import React, { Suspense } from 'react';
import { ProfileClient } from './ProfileClient';

/**
 * @fileOverview High-Fidelity Member Identity Entry Node.
 * Strictly compliant with Next.js 15 asynchronous routing architecture.
 */

export function generateStaticParams() {
  return [{ userId: 'current' }];
}

interface PageProps {
    params: Promise<{ userId: string }>;
}

export default async function ProfilePage({ params }: PageProps) {
  // Next.js 15 Enforced: Explicitly await the params Promise to ensure stable coordinate resolution.
  const { userId } = await params;
  
  return (
    <Suspense fallback={<div className="h-screen flex items-center justify-center bg-background"><div className="h-8 w-8 animate-spin border-4 border-primary border-t-transparent rounded-full" /></div>}>
        <ProfileClient params={{ userId }} />
    </Suspense>
  );
}
