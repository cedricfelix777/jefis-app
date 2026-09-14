import React, { Suspense } from 'react';
import { ProfileView } from './ProfileView';
import { Loader2 } from 'lucide-react';

/**
 * @fileOverview High-Fidelity Member Identity Entry Node.
 * Strictly compliant with Next.js 15 asynchronous routing architecture.
 * HARDENED: Static Export Safeguard enabled to inline profile nodes during build.
 */

export const dynamic = 'force-static';
export const dynamicParams = false;

export async function generateStaticParams() {
  return [
    { userId: 'sample-user-1' },
    { userId: 'sample-user-2' },
    { userId: 'current' }
  ];
}

interface PageProps {
    params: Promise<{ userId: string }>;
}

export default async function ProfilePage({ params }: PageProps) {
  const { userId } = await params;
  
  return (
    <Suspense fallback={
        <div className="fixed inset-0 flex flex-col items-center justify-center bg-background z-[2000]">
            <Loader2 className="h-10 w-10 animate-spin text-primary opacity-20" />
            <p className="text-[10px] font-black uppercase tracking-[0.4em] mt-4 opacity-40">Syncing Identity Node</p>
        </div>
    }>
        <ProfileView userId={userId} />
    </Suspense>
  );
}
