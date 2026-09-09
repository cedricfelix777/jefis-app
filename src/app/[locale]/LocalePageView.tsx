'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { MarketFeed } from '@/components/marketplace/MarketFeed';
import { useInteractionStore } from '@/lib/store';
import { Loader2 } from 'lucide-react';

/**
 * @fileOverview High-Fidelity Ecosystem Market Hub.
 * Isolated to render strictly the Marketplace content to prevent route layout leakage.
 * ALIGNED: Locked in as the primary commerce node for the localized root.
 */
export default function LocalePageView() {
    const setIsReelPlaying = useInteractionStore(state => state.setIsReelPlaying);
    const [isMounted, setIsMounted] = useState(false);

    useEffect(() => {
        setIsMounted(true);
        // Reset immersive media recovery state when returning to the marketplace node
        setIsReelPlaying(false);
    }, [setIsReelPlaying]);

    if (!isMounted) return null;

    return (
        <div className="relative h-full w-full bg-background overflow-hidden">
            <div className="h-full overflow-y-auto scrollbar-hide">
                <Suspense fallback={
                    <div className="h-full w-full flex flex-col items-center justify-center gap-4 py-32 opacity-20">
                        <Loader2 className="h-10 w-10 animate-spin text-primary" />
                        <p className="text-[10px] font-black uppercase tracking-[0.4em]">Establishing Market Node</p>
                    </div>
                }>
                    <MarketFeed />
                </Suspense>
            </div>
        </div>
    );
}
