'use client';

import React, { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { MarketFeed } from '@/components/marketplace/MarketFeed';
import { ReelsFeed } from '@/components/reels/ReelsFeed';
import { SocialFeed } from '@/components/socialize/SocialFeed';
import { MessagesFeed } from '@/components/messages/MessagesFeed';
import { useInteractionStore } from '@/lib/store';
import { audioManager } from '@/lib/audio-manager';

/**
 * @fileOverview High-Fidelity Ecosystem Hub Manager.
 * Optimized for Next.js 15: Uses state-based persistence to eliminate switching latency.
 */
export default function LocalePageView() {
    const searchParams = useSearchParams();
    const router = useRouter();
    
    // 1. Tab State Protocol
    const initialTab = searchParams.get('tab') || 'market';
    const [activeTab, setActiveTab] = useState(initialTab);

    useEffect(() => {
        const tab = searchParams.get('tab') || 'market';
        setActiveTab(tab);
    }, [searchParams]);

    // 2. Interaction Store Sync
    const setIsReelPlaying = useInteractionStore(state => state.setIsReelPlaying);

    useEffect(() => {
        setIsReelPlaying(activeTab === 'reels');
        if (activeTab === 'reels') {
            audioManager.stopBGM();
        }
    }, [activeTab, setIsReelPlaying]);

    return (
        <div className="relative h-full w-full bg-background overflow-hidden">
            {/* MEMORY PRESERVATION NODE: Using `hidden` to keep state, 
                except for REELS which unmounts to save GPU RAM. */}
            
            <div className={activeTab === 'market' ? 'block h-full overflow-y-auto' : 'hidden'}>
                <MarketFeed />
            </div>

            <div className={activeTab === 'socialize' ? 'block h-full overflow-y-auto' : 'hidden'}>
                <SocialFeed />
            </div>

            <div className={activeTab === 'messages' ? 'block h-full overflow-y-auto' : 'hidden'}>
                <MessagesFeed />
            </div>

            {/* GPU RECOVERY NODE: Reels only exists when active */}
            {activeTab === 'reels' && (
                <div className="fixed inset-0 z-0 bg-black">
                    <ReelsFeed />
                </div>
            )}
        </div>
    );
}