'use client';

import React, { useState, useEffect, useTransition, Suspense, useMemo } from 'react';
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
    
    // 1. Initial State Node: Derive from search params instantly
    const initialTab = useMemo(() => searchParams.get('tab') || 'market', []);
    const [activeTab, setActiveTab] = useState(initialTab);

    // Synchronize state with URL pulse
    useEffect(() => {
        const tab = searchParams.get('tab') || 'market';
        startTransition(() => {
            setActiveTab(tab);
        });
    }, [searchParams]);

    // 2. Interaction Store Sync
    const setIsReelPlaying = useInteractionStore(state => state.setIsReelPlaying);

    useEffect(() => {
        const isReels = activeTab === 'reels';
        setIsReelPlaying(isReels);
        if (isReels) {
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
                Non-active feeds are visually hidden but preserved in the DOM.
            */}
            
            <div className={cn("h-full overflow-y-auto", activeTab === 'market' ? 'block' : 'hidden')}>
                <Suspense fallback={<FeedPlaceholder />}>
                    <MarketFeed />
                </Suspense>
            </div>

            <div className={cn("h-full overflow-y-auto", activeTab === 'socialize' ? 'block' : 'hidden')}>
                <Suspense fallback={<FeedPlaceholder />}>
                    <SocialFeed />
                </Suspense>
            </div>

            <div className={cn("h-full overflow-y-auto", activeTab === 'messages' ? 'block' : 'hidden')}>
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

import { cn } from '@/lib/utils';

function FeedPlaceholder({ isDark }: { isDark?: boolean }) {
    return (
        <div className={cn("h-full w-full flex items-center justify-center", isDark ? 'bg-black text-white' : 'bg-background')}>
            <Loader2 className="h-8 w-8 animate-spin text-primary opacity-20" />
        </div>
    );
}