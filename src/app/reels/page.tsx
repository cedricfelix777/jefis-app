import React, { Suspense } from 'react';
import { ReelsFeed } from '@/components/reels/ReelsFeed';
import { Loader2 } from 'lucide-react';

/**
 * @fileOverview High-Fidelity Reels Hub Entry Node.
 * NEXT.JS 15 PROTOCOL: Refactored to a Server Component with static params.
 * This ensures the immersive media feed is pre-compiled for mobile deployment.
 */

export const dynamic = 'force-static';
export const dynamicParams = false;

export async function generateStaticParams() {
  return [{}];
}

export default function ReelsPage() {
    return (
        <Suspense fallback={
            <div className="fixed inset-0 bg-black flex flex-col items-center justify-center gap-4">
                <Loader2 className="h-10 w-10 animate-spin text-primary opacity-20" />
                <p className="text-[10px] font-black uppercase tracking-[0.4em] text-white/20">Syncing Media Node</p>
            </div>
        }>
            <ReelsFeed />
        </Suspense>
    );
}
