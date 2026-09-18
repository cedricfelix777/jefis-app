import React, { Suspense } from 'react';
import { ReelsFeed } from '@/components/reels/ReelsFeed';
import { Loader2 } from 'lucide-react';

/**
 * @fileOverview High-Fidelity Reels Hub Entry Node.
 * NEXT.JS 15 PROTOCOL: Static page node for ecosystem media.
 */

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
