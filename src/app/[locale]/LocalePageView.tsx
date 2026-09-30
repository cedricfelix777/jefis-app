
'use client';

import React, { useState, useEffect } from 'react';
import { MarketFeed } from '@/components/marketplace/MarketFeed';
import { useInteractionStore } from '@/lib/store';

/**
 * @fileOverview Localized Hub View Node.
 * Coordinates global interaction states for the primary Marketplace grid.
 */
export default function LocalePageView() {
    const setIsReelPlaying = useInteractionStore(state => state.setIsReelPlaying);
    const [isMounted, setIsMounted] = useState(false);

    useEffect(() => {
        setIsMounted(true);
        // Ensure immersive media is paused on hub entry to free GPU nodes
        setIsReelPlaying(false);
    }, [setIsReelPlaying]);

    if (!isMounted) return null;

    return (
        <main className="min-h-screen">
            <MarketFeed />
        </main>
    );
}
