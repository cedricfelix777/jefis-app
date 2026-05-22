'use client';

import { ReelCard } from "@/components/reel-card";
import { useFirebase, useCollection, useMemoFirebase } from "@/firebase";
import { collection, query, orderBy, limit } from "firebase/firestore";
import { PlayCircle, Loader2, Sparkles, AlertCircle, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";
import { allReels as fallbackReels } from "@/lib/reels-data";
import { useMemo, useState, useEffect, useRef } from "react";

/**
 * @fileOverview Optimized Immersive Reels Feed.
 * Uses IntersectionObserver to ensure only the active video in the viewport plays.
 */

export default function ReelsPage() {
    const { firestore } = useFirebase();
    const router = useRouter();
    const [activeReelId, setActiveReelId] = useState<string | null>(null);
    const containerRef = useRef<HTMLDivElement>(null);
    
    const reelsQuery = useMemoFirebase(() => {
        if (!firestore) return null;
        return query(
            collection(firestore, 'reels'),
            orderBy('createdAt', 'desc'),
            limit(20)
        );
    }, [firestore]);

    const { data: dbReels, isLoading, error } = useCollection(reelsQuery);

    const reels = useMemo(() => {
        if (!dbReels || dbReels.length === 0) return fallbackReels;
        return [...dbReels, ...fallbackReels];
    }, [dbReels]);

    // IntersectionObserver to control playback
    useEffect(() => {
        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        const id = entry.target.getAttribute('data-reel-id');
                        setActiveReelId(id);
                    }
                });
            },
            { threshold: 0.6 } // Video must be 60% visible to trigger play
        );

        const elements = containerRef.current?.querySelectorAll('[data-reel-id]');
        elements?.forEach((el) => observer.observe(e));

        return () => observer.disconnect();
    }, [reels]);

    if (error) {
        return (
            <div className="h-[calc(100dvh-4rem)] flex flex-col items-center justify-center text-center p-8 bg-black text-white gap-6">
                <AlertCircle className="h-16 w-16 text-red-500" />
                <h2 className="text-2xl font-black italic uppercase tracking-tighter">Connection Interrupted</h2>
                <p className="text-sm text-white/60 max-w-xs">We couldn't reach the video stream. Please check your internet.</p>
                <Button onClick={() => window.location.reload()} variant="outline" className="rounded-full h-12 px-8 font-black uppercase tracking-tighter border-white/20 text-white">Retry Connection</Button>
            </div>
        );
    }

    return (
        <div className="relative -mt-40 h-[calc(100dvh-4rem)] w-full max-w-lg mx-auto flex flex-col overflow-hidden bg-black shadow-2xl border-x border-white/5 z-0">
            <div className="absolute top-24 left-1/2 -translate-x-1/2 z-40 flex items-center gap-2 bg-black/40 backdrop-blur-md px-4 py-1.5 rounded-full border border-white/10 pointer-events-none">
                <Sparkles className="h-3 w-3 text-primary animate-pulse" />
                <span className="text-[10px] font-black uppercase tracking-[0.2em] text-white">Live Stream</span>
            </div>

            <div className="absolute top-24 right-4 z-40">
                <Button variant="ghost" size="icon" className="rounded-full bg-white/10 text-white backdrop-blur-md" onClick={() => router.push('/publish/reel')}>
                    <Plus className="h-5 w-5" />
                </Button>
            </div>

            <div ref={containerRef} className="flex-1 overflow-y-scroll snap-y snap-mandatory scrollbar-hide h-full w-full">
                {isLoading && (!reels || reels.length === 0) ? (
                    <div className="h-full flex flex-col items-center justify-center text-white gap-6">
                        <div className="relative">
                            <Loader2 className="h-12 w-12 animate-spin text-primary" />
                            <div className="absolute inset-0 blur-xl bg-primary/20 animate-pulse" />
                        </div>
                        <p className="text-[10px] font-black uppercase tracking-[0.3em] opacity-40">Tuning In</p>
                    </div>
                ) : reels && reels.length > 0 ? (
                    reels.map((reel, idx) => (
                        <div 
                            key={`reel-${reel.id}-${idx}`} 
                            data-reel-id={reel.id}
                            className="h-full w-full snap-start snap-always flex-shrink-0 flex items-center justify-center bg-black"
                        >
                            <ReelCard reel={reel} isActive={activeReelId === reel.id} />
                        </div>
                    ))
                ) : (
                    <div className="h-full flex flex-col items-center justify-center text-center p-12 text-muted-foreground gap-6">
                        <PlayCircle className="h-20 w-20 opacity-10 animate-pulse" />
                        <p className="text-lg font-black italic uppercase tracking-tighter text-white/40">No live reels yet</p>
                        <Button onClick={() => router.push('/publish/reel')} className="rounded-full font-black uppercase tracking-tighter border-primary text-primary hover:bg-primary/10">Share First Reel</Button>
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
    );
}