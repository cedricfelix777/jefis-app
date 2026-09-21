'use client';
import React, { useState, useEffect } from 'react';
import { MarketFeed } from '@/components/marketplace/MarketFeed';
import { useInteractionStore } from '@/lib/store';

/**
 * @fileOverview Client-side entry for the localized hub.
 * Fixed: Corrected 'wstate' typo and added missing 'useState' import.
 */
export default function LocalePageView() {
    const setIsReelPlaying = useInteractionStore(state => state.setIsReelPlaying);
    const [isMounted, setIsMounted] = useState(false);

    useEffect(() => {
        setIsMounted(true);
        setIsReelPlaying(false);
    }, [setIsReelPlaying]);

    if (!isMounted) return null;

    return (
        <main className="min-h-screen">
            <MarketFeed />
        </main>
    );
}
