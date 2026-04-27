
'use client';

import { ReelCard } from "@/components/reel-card";
import { allReels } from "@/lib/reels-data";
import { useMemo } from "react";
import { useUser, useCollection, useMemoFirebase } from "@/firebase";
import { collection, query, orderBy, limit } from "firebase/firestore";
import { PlayCircle, Loader2, Sparkles } from "lucide-react";

/**
 * @fileOverview Optimized Reels Feed.
 * Implements a vertical full-screen experience with strict 9:16 snapping.
 */

export default function ReelsPage() {
    const { firestore } = useUser();
    
    const reelsQuery = useMemoFirebase(() => {
        if (!firestore) return null;
        return query(
            collection(firestore, 'reels'),
            orderBy('createdAt', 'desc'),
            limit(20)
        );
    }, [firestore]);

    const { data: firestoreReels, isLoading } = useCollection(reelsQuery);

    const displayReels = useMemo(() => {
        if (firestoreReels && firestoreReels.length > 0) return firestoreReels;
        return allReels;
    }, [firestoreReels]);

    return (
        <div className="h-[calc(100vh-14rem)] w-full max-w-lg mx-auto flex flex-col overflow-hidden bg-black md:rounded-[2.5rem] shadow-2xl relative border-x border-white/5 ring-8 ring-black/5">
            {/* Top Indicator */}
            <div className="absolute top-6 left-1/2 -translate-x-1/2 z-40 flex items-center gap-2 bg-black/20 backdrop-blur-md px-4 py-1.5 rounded-full border border-white/10 pointer-events-none">
                <Sparkles className="h-3 w-3 text-primary animate-pulse" />
                <span className="text-[10px] font-black uppercase tracking-[0.2em] text-white">Recommended</span>
            </div>

            {/* Vertical Scroll Container */}
            <div className="flex-1 overflow-y-scroll snap-y snap-mandatory scrollbar-hide h-full">
                {isLoading ? (
                    <div className="h-full flex flex-col items-center justify-center text-white gap-6">
                        <div className="relative">
                            <Loader2 className="h-12 w-12 animate-spin text-primary" />
                            <div className="absolute inset-0 blur-xl bg-primary/20 animate-pulse" />
                        </div>
                        <div className="text-center space-y-1">
                            <p className="text-[10px] font-black uppercase tracking-[0.3em] opacity-40">Connecting to Stream</p>
                            <p className="text-[8px] italic opacity-20 uppercase font-bold">Optimizing playback...</p>
                        </div>
                    </div>
                ) : displayReels.length > 0 ? (
                    displayReels.map(reel => (
                        <div key={`reel-${reel.id}`} className="h-full w-full snap-start snap-always flex-shrink-0 overflow-hidden">
                            <ReelCard reel={reel as any} />
                        </div>
                    ))
                ) : (
                    <div className="h-full flex flex-col items-center justify-center text-center p-12 text-muted-foreground gap-6">
                        <PlayCircle className="h-20 w-20 opacity-10 animate-pulse" />
                        <div className="space-y-1">
                            <p className="text-lg font-black italic tracking-tighter uppercase text-white/40">The feed is resting</p>
                            <p className="text-xs font-medium opacity-60">Check back later for new stories.</p>
                        </div>
                    </div>
                )}
            </div>

            <style jsx global>{`
                .scrollbar-hide::-webkit-scrollbar {
                    display: none;
                }
                .scrollbar-hide {
                    -ms-overflow-style: none;
                    scrollbar-width: none;
                }
            `}</style>
        </div>
    )
}
