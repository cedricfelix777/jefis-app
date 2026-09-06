'use client';

import React, { useState, useEffect, useTransition, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { MarketFeed } from '@/components/marketplace/MarketFeed';
import { ReelsFeed } from '@/components/reels/ReelsFeed';
import { SocialFeed } from '@/components/socialize/SocialFeed';
import { MessagesFeed } from '@/components/messages/MessagesFeed';
import { useInteractionStore } from '@/lib/store';
import { audioManager } from '@/lib/audio-manager';
import { Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

/**
 * @fileOverview High-Fidelity Ecosystem Hub Manager.
 * HARDENED: Refactored tab state to resolve hydration mismatch errors.
 * Logic: Always pre-renders 'market' on server, hydrates URL tab on client.
 */
export default function LocalePageView() {
    const searchParams = useSearchParams();
    const [isPending, startTransition] = useTransition();
    const setIsReelPlaying = useInteractionStore(state => state.setIsReelPlaying);
    
    // 1. Initial State Node: Safe for server-side pre-render
    const [activeTab, setActiveTab] = useState<string | null>(null);

    // 2. Pulse Sync: Establish client-side coordinate from URL
    useEffect(() => {
        const tab = searchParams.get('tab') || 'market';
        startTransition(() => {
            setActiveTab(tab);
        });
    }, [searchParams]);

    useEffect(() => {
        const isReels = activeTab === 'reels';
        setIsReelPlaying(isReels);
        if (isReels) {
            audioManager.stopBGM();
        }
    }, [activeTab, setIsReelPlaying]);

    // 3. Render Protocol
    // Default to 'market' during hydration to prevent blank state
    const currentTab = activeTab || 'market';

    return (
        <div className="relative h-full w-full bg-background overflow-hidden">
            {/* HYDRATION OVERLAY */}
            {(isPending || !activeTab) && (
                <div className="absolute top-0 left-0 right-0 z-[60] flex justify-center pt-2">
                    <div className="bg-primary/90 text-white px-4 py-1 rounded-full text-[8px] font-black uppercase tracking-widest flex items-center gap-2 shadow-xl animate-in fade-in slide-in-from-top-2">
                        <Loader2 className="h-3 w-3 animate-spin" />
                        Syncing Node...
                    </div>
                </div>
            )}

            <div className={cn("h-full overflow-y-auto", currentTab === 'market' ? 'block' : 'hidden')}>
                <Suspense fallback={<FeedPlaceholder />}>
                    <MarketFeed />
                </Suspense>
            </div>

            <div className={cn("h-full overflow-y-auto", currentTab === 'socialize' ? 'block' : 'hidden')}>
                <Suspense fallback={<FeedPlaceholder />}>
                    <SocialFeed />
                </Suspense>
            </div>

            <div className={cn("h-full overflow-y-auto", currentTab === 'messages' ? 'block' : 'hidden')}>
                <Suspense fallback={<FeedPlaceholder />}>
                    <MessagesFeed />
                </Suspense>
            </div>

            {currentTab === 'reels' && (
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
        <div className={cn("h-full w-full flex items-center justify-center", isDark ? 'bg-black text-white' : 'bg-background')}>
            <Loader2 className="h-8 w-8 animate-spin text-primary opacity-20" />
        </div>
    );
}
