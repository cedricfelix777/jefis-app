
'use client';

import { ReelCard } from "@/components/reel-card";
import { allReels } from "@/lib/reels-data";
import { useMemo } from "react";
import { useUser, useCollection, useMemoFirebase } from "@/firebase";
import { collection, query, orderBy, limit } from "firebase/firestore";
import { PlayCircle, Loader2 } from "lucide-react";

/**
 * @fileOverview Optimized Reels Feed.
 * Implements a vertical full-screen experience with snapping.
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
        <div className="h-[calc(100vh-14rem)] w-full max-w-lg mx-auto flex flex-col overflow-hidden bg-black md:rounded-3xl shadow-2xl relative border-x border-white/5">
            {/* Vertical Scroll Container */}
            <div className="flex-1 overflow-y-scroll snap-y snap-mandatory scrollbar-hide h-full">
                {isLoading ? (
                    <div className="h-full flex flex-col items-center justify-center text-white gap-6">
                        <div className="relative">
                            <Loader2 className="h-12 w-12 animate-spin text-primary" />
                            <div className="absolute inset-0 blur-xl bg-primary/20 animate-pulse" />
                        </div>
                        <p className="text-[10px] font-black uppercase tracking-[0.3em] opacity-40">Connecting to Reels...</p>
                    </div>
                ) : displayReels.length > 0 ? (
                    displayReels.map(reel => (
                        <div key={`reel-${reel.id}`} className="h-full w-full snap-start snap-always flex-shrink-0">
                            <ReelCard reel={reel as any} />
                        </div>
                    ))
                ) : (
                    <div className="h-full flex flex-col items-center justify-center text-center p-12 text-muted-foreground gap-6">
                        <PlayCircle className="h-20 w-20 opacity-10 animate-pulse" />
                        <div className="space-y-1">
                            <p className="text-lg font-black italic tracking-tighter uppercase text-white/40">No Reels Found</p>
                            <p className="text-xs font-medium opacity-60">Be the first to share a reel!</p>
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
