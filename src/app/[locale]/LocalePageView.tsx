'use client';
import React, { useState, useEffect } from 'react';
import { MarketFeed } from '@/components/marketplace/MarketFeed';
import { useInteractionStore } from '@/lib/store';

/**
 * @fileOverview Localized Hub View Node.
 * Fixed: Resolved wstate typo and added missing useState import.
 */
export default function LocalePageView() {
    const setIsReelPlaying = useInteractionStore(state => state.setIsReelPlaying);
    const [isMounted, setIsMounted] = useState(false);

    useEffect(() => {
        setIsMounted(true);
        // Ensure immersive media is paused on hub entry
        setIsReelPlaying(false);
    }, [setIsReelPlaying]);

    if (!isMounted) return null;

    return (
        <main className="min-h-screen">
            <MarketFeed />
        </main>
    );
}
