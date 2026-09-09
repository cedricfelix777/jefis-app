'use client';

import React, { useState, useEffect, useTransition, Suspense } from 'react';
import { MarketFeed } from '@/components/marketplace/MarketFeed';
import { useInteractionStore } from '@/lib/store';
import { Loader2 } from 'lucide-react';

/**
 * @fileOverview High-Fidelity Ecosystem Market Hub.
 * Isolated to render strictly the Marketplace content to prevent route layout leakage.
 */
export default function LocalePageView() {
    const setIsReelPlaying = useInteractionStore(state => state.setIsReelPlaying);
    const [isMounted, setIsMounted] = useState(false);

    useEffect(() => {
        setIsMounted(true);
        // Ensure media recovery state is reset when at the market node
        setIsReelPlaying(false);
    }, [setIsReelPlaying]);

    if (!isMounted) return null;

    return (
        <div className="relative h-full w-full bg-background overflow-hidden">
            <div className="h-full overflow-y-auto">
                <Suspense fallback={
                    <div className="h-full w-full flex items-center justify-center">
                        <Loader2 className="h-8 w-8 animate-spin text-primary opacity-20" />
                    </div>
                }>
                    <MarketFeed />
                </Suspense>
            </div>
        </div>
    );
}
