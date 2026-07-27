'use client';

import React, { useState, useEffect, useTransition, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { MarketFeed } from '@/components/marketplace/MarketFeed';
import { ReelsFeed } from '@/components/reels/ReelsFeed';
import { SocialFeed } from '@/components/socialize/SocialFeed';
import { MessagesFeed } from '@/components/messages/MessagesFeed';
import { useInteractionStore } from '@/lib/store';
import { audioManager } from '@/lib/audio-manager';
import { Loader2 } from 'lucide-react';

/**
 * @fileOverview High-Fidelity Ecosystem Hub Manager.
 * Optimized for Next.js 15: Uses Transition Deferral to eliminate tab-switch lag.
 * Implements View Preservation while isolating heavy hydration nodes.
 */
export default function LocalePageView() {
    const searchParams = useSearchParams();
    const [isPending, startTransition] = useTransition();
    
    // 1. Tab State Protocol
    const [activeTab, setActiveTab] = useState(searchParams.get('tab') || 'market');

    // Sync state with URL changes from BottomNav
    useEffect(() => {
        const tab = searchParams.get('tab') || 'market';
        startTransition(() => {
            setActiveTab(tab);
        });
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
            {/* HYDRATION OVERLAY: Provides immediate feedback during heavy node shifts */}
            {isPending && (
                <div className="absolute top-0 left-0 right-0 z-[60] flex justify-center pt-2">
                    <div className="bg-primary/90 text-white px-4 py-1 rounded-full text-[8px] font-black uppercase tracking-widest flex items-center gap-2 shadow-xl animate-in fade-in slide-in-from-top-2">
                        <Loader2 className="h-3 w-3 animate-spin" />
                        Syncing Node...
                    </div>
                </div>
            )}

            {/* 
                MEMORY PRESERVATION PROTOCOL: 
                Using CSS `hidden` keeps React state/scroll intact for "Instant" feel.
                Reels is unmounted to purge GPU VRAM.
            */}
            
            <div className={activeTab === 'market' ? 'block h-full overflow-y-auto' : 'hidden'}>
                <Suspense fallback={<FeedPlaceholder />}>
                    <MarketFeed />
                </Suspense>
            </div>

            <div className={activeTab === 'socialize' ? 'block h-full overflow-y-auto' : 'hidden'}>
                <Suspense fallback={<FeedPlaceholder />}>
                    <SocialFeed />
                </Suspense>
            </div>

            <div className={activeTab === 'messages' ? 'block h-full overflow-y-auto' : 'hidden'}>
                <Suspense fallback={<FeedPlaceholder />}>
                    <MessagesFeed />
                </Suspense>
            </div>

            {activeTab === 'reels' && (
                <div className="fixed inset-0 z-0 bg-black">
                    <Suspense fallback={<FeedPlaceholder isDark />}>
                        <ReelsFeed />
                    </Suspense>
                </div>
            )}
        </div>
    );
}

function FeedPlaceholder({ isDark }: { isDark?: boolean }) {
    return (
        <div className={`h-full w-full flex items-center justify-center ${isDark ? 'bg-black text-white' : 'bg-background'}`}>
            <Loader2 className="h-8 w-8 animate-spin text-primary opacity-20" />
        </div>
    );
}
