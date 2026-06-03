'use client';

import dynamic from 'next/dynamic';
import { useFirebase } from "@/firebase";
import { collection, query, orderBy, limit, where, getDocs, startAfter, DocumentData, QueryDocumentSnapshot } from "firebase/firestore";
import { PlayCircle, Loader2, Sparkles, AlertCircle, Plus, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";
import { useState, useEffect, useRef, useCallback } from "react";
import { SkeletonLoader } from "@/components/SkeletonLoader";

const REELS_PER_PAGE = 5;

// Dynamic import for ReelCard to lazy-load hls.js and heavy UI nodes
const ReelCard = dynamic(() => import('@/components/reel-card').then(mod => mod.ReelCard), {
  ssr: false,
  loading: () => <SkeletonLoader count={1} variant="reel" className="h-full w-full p-0" />
});

/**
 * @fileOverview Production-Ready Immersive Reels Feed.
 * Optimized for high-performance with dynamic code splitting and visibility thresholds.
 * Matches EXACT composite index order: status (ASC), createdAt (DESC).
 */
export default function ReelsPage() {
    const { firestore } = useFirebase();
    const router = useRouter();
    
    const [reels, setReels] = useState<any[]>([]);
    const [lastVisible, setLastVisible] = useState<QueryDocumentSnapshot<DocumentData> | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isFetchingMore, setIsFetchingMore] = useState(false);
    const [hasMore, setHasMore] = useState(true);
    const [activeReelId, setActiveReelId] = useState<string | null>(null);
    const [error, setError] = useState(false);
    
    const containerRef = useRef<HTMLDivElement>(null);

    const fetchReels = useCallback(async (isInitial = false) => {
        if (!firestore) return;
        
        try {
            if (isInitial) setIsLoading(true);
            else setIsFetchingMore(true);

            const reelsRef = collection(firestore, 'reels');
            
            // Hardened Query: Matches composite index requirements
            let q = query(
                reelsRef,
                where('status', '==', 'ready'),
                orderBy('createdAt', 'desc'),
                limit(REELS_PER_PAGE)
            );

            if (!isInitial && lastVisible) {
                q = query(q, startAfter(lastVisible));
            }

            const snapshot = await getDocs(q);
            
            if (snapshot.empty) {
                if (isInitial) setReels([]);
                setHasMore(false);
            } else {
                const newItems = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
                if (isInitial) setReels(newItems);
                else setReels(prev => [...prev, ...newItems]);
                
                setLastVisible(snapshot.docs[snapshot.docs.length - 1]);
                setHasMore(snapshot.docs.length === REELS_PER_PAGE);
            }
            setError(false);
        } catch (err) {
            console.error("Reels Sync Error (Check Indexes):", err);
            setError(true);
        } finally {
            setIsLoading(false);
            setIsFetchingMore(false);
        }
    }, [firestore, lastVisible]);

    useEffect(() => {
        fetchReels(true);
    }, [fetchReels]);

    // IntersectionObserver to control playback with 0.8 (80%) threshold
    useEffect(() => {
        if (reels.length === 0) return;

        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting && entry.intersectionRatio >= 0.8) {
                        const id = entry.target.getAttribute('data-reel-id');
                        setActiveReelId(id);
                    }
                });
            },
            { threshold: 0.8, rootMargin: '0px' }
        );

        const elements = containerRef.current?.querySelectorAll('[data-reel-id]');
        elements?.forEach((el) => observer.observe(el));

        return () => observer.disconnect();
    }, [reels]);

    if (error && reels.length === 0) {
        return (
            <div className="h-[calc(100dvh-4rem)] flex flex-col items-center justify-center text-center p-8 bg-black text-white gap-6">
                <AlertCircle className="h-16 w-16 text-red-500" />
                <h2 className="text-2xl font-black italic uppercase tracking-tighter">Sync Interrupted</h2>
                <p className="text-sm text-white/60 max-w-xs">Ecosystem signal lost or index deployment pending. Please verify your connection.</p>
                <Button onClick={() => fetchReels(true)} variant="outline" className="rounded-full h-12 px-8 font-black uppercase tracking-tighter border-white/20 text-white">Retry Link</Button>
            </div>
        );
    }

    return (
        <div className="relative -mt-40 h-[calc(100dvh-4rem)] w-full max-w-lg mx-auto flex flex-col overflow-hidden bg-black shadow-2xl border-x border-white/5 z-0">
            <div className="absolute top-24 left-1/2 -translate-x-1/2 z-40 flex items-center gap-2 bg-black/40 backdrop-blur-md px-4 py-1.5 rounded-full border border-white/10 pointer-events-none">
                <Sparkles className="h-3 w-3 text-primary animate-pulse" />
                <span className="text-[10px] font-black uppercase tracking-[0.2em] text-white">Direct Stream</span>
            </div>

            <div className="absolute top-24 right-4 z-40">
                <Button variant="ghost" size="icon" className="rounded-full bg-white/10 h-10 w-10 text-white backdrop-blur-md" onClick={() => router.push('/publish/reel')}>
                    <Plus className="h-5 w-5" />
                </Button>
            </div>

            <div ref={containerRef} className="flex-1 overflow-y-scroll snap-y snap-mandatory scrollbar-hide h-full w-full">
                {isLoading && reels.length === 0 ? (
                    <div className="h-full flex flex-col items-center justify-center text-white gap-6">
                        <div className="relative">
                            <Loader2 className="h-12 w-12 animate-spin text-primary" />
                            <div className="absolute inset-0 blur-xl bg-primary/20 animate-pulse" />
                        </div>
                        <p className="text-[10px] font-black uppercase tracking-[0.3em] opacity-40">Tuning Channels</p>
                    </div>
                ) : reels.length > 0 ? (
                    <>
                        {reels.map((reel, idx) => (
                            <div 
                                key={`reel-${reel.id}-${idx}`} 
                                data-reel-id={reel.id}
                                className="h-full w-full snap-start snap-always flex-shrink-0 flex items-center justify-center bg-black"
                            >
                                <ReelCard reel={reel} isActive={activeReelId === reel.id} />
                            </div>
                        ))}
                        
                        {hasMore && (
                            <div className="h-full w-full snap-start flex items-center justify-center bg-black p-8">
                                <Button 
                                    variant="outline" 
                                    className="rounded-full border-white/20 text-white font-black uppercase tracking-widest gap-2"
                                    onClick={() => fetchReels(false)}
                                    disabled={isFetchingMore}
                                >
                                    {isFetchingMore ? <Loader2 className="animate-spin h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                                    Sync More Reels
                                </Button>
                            </div>
                        )}
                    </>
                ) : (
                    <div className="h-full flex flex-col items-center justify-center text-center p-12 text-muted-foreground gap-6">
                        <PlayCircle className="h-20 w-20 opacity-10 animate-pulse" />
                        <p className="text-lg font-black italic uppercase tracking-tighter text-white/40">Broadcasting Silent</p>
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