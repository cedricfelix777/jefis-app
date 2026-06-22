'use client';

import dynamic from 'next/dynamic';
import { useFirebase } from "@/firebase";
import { collectionGroup, query, orderBy, limit, where, getDocs, startAfter, DocumentData, QueryDocumentSnapshot } from "firebase/firestore";
import { PlayCircle, Loader2, Sparkles, AlertCircle, Plus, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";
import { useState, useEffect, useRef, useCallback } from "react";

const REELS_PER_PAGE = 5;

// Dynamic import for ReelCard to lazy-load hls.js and heavy UI nodes, ensuring hydration safety
const ReelCard = dynamic(() => import('@/components/reel-card').then(mod => mod.ReelCard), {
  ssr: false,
  loading: () => (
    <div className="h-full w-full flex items-center justify-center bg-black">
        <Loader2 className="h-8 w-8 animate-spin text-primary opacity-20" />
    </div>
  )
});

/**
 * @fileOverview High-Fidelity Immersive Reels Feed.
 * Implements Pillar 1: Immersive UI via Vertical Snap-Scrolling (snap-type: y mandatory).
 * Optimized with collectionGroup query and composite indexing for high-speed discovery.
 */
export default function ReelsPage() {
    const { firestore, isUserLoading } = useFirebase() || {};
    const router = useRouter();
    
    const [reels, setReels] = useState<any[]>([]);
    const [lastVisible, setLastVisible] = useState<QueryDocumentSnapshot<DocumentData> | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isFetchingMore, setIsFetchingMore] = useState(false);
    const [hasMore, setHasMore] = useState(true);
    const [activeReelId, setActiveReelId] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [mounted, setMounted] = useState(false);
    
    const containerRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        setMounted(true);
    }, []);

    const fetchReels = useCallback(async (isInitial = false) => {
        // High-Fidelity Guard: Prevent transmission until auth state is confirmed and firestore is ready
        // "Missing or insufficient permissions" often fires if the query is dispatched before auth initialization.
        if (!firestore || isUserLoading) return;
        
        try {
            if (isInitial) {
                setIsLoading(true);
                setLastVisible(null);
            } else {
                setIsFetchingMore(true);
            }

            // Using collectionGroup for cross-ecosystem vertical feed discovery
            // Requires composite index on: status (ASC), createdAt (DESC), __name__ (DESC)
            const reelsQueryRef = collectionGroup(firestore, 'reels');
            
            let q = query(
                reelsQueryRef,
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
            setError(null);
        } catch (err: any) {
            console.error("Reels Sync Error:", err);
            // Elegantly handle missing index or connection errors
            if (err.code === 'failed-precondition') {
                setError("Market index node is currently propagating. Reconnecting shortly...");
            } else if (err.code === 'permission-denied') {
                setError("Security Protocol: Access restricted. Please sign in or refresh.");
            } else {
                setError("Ecosystem signal interrupted. Retrying transmission...");
            }
        } finally {
            setIsLoading(false);
            setIsFetchingMore(false);
        }
    }, [firestore, lastVisible, isUserLoading]);

    useEffect(() => {
        // Only initiate sync after client mount and auth loading completion
        if (mounted && !isUserLoading) {
            fetchReels(true);
        }
    }, [mounted, isUserLoading, fetchReels]);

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

    if (!mounted) return null; 

    if (error && reels.length === 0) {
        return (
            <div className="fixed inset-0 z-50 flex flex-col items-center justify-center text-center p-8 bg-black text-white gap-6">
                <AlertCircle className="h-16 w-16 text-red-500" />
                <h2 className="text-2xl font-black italic uppercase tracking-tighter">Sync Interrupted</h2>
                <p className="text-sm text-white/60 max-w-xs italic">"{error}"</p>
                <Button onClick={() => fetchReels(true)} variant="outline" className="rounded-full h-12 px-8 font-black uppercase tracking-tighter border-white/20 text-white">Retry Link</Button>
            </div>
        );
    }

    return (
        <div className="fixed inset-x-0 bottom-0 top-16 bg-black z-0 flex flex-col overflow-hidden pb-16">
            <div className="absolute top-8 left-1/2 -translate-x-1/2 z-40 flex items-center gap-2 bg-black/40 backdrop-blur-md px-4 py-1.5 rounded-full border border-white/10 pointer-events-none">
                <Sparkles className="h-3 w-3 text-primary animate-pulse" />
                <span className="text-[10px] font-black uppercase tracking-[0.2em] text-white">Direct Stream</span>
            </div>

            <div className="absolute top-8 right-4 z-40">
                <Button id="reel-upload-trigger" name="upload-reel" variant="ghost" size="icon" className="rounded-full bg-white/10 h-10 w-10 text-white backdrop-blur-md" onClick={() => router.push('/publish/reel')}>
                    <Plus className="h-5 w-5" />
                </Button>
            </div>

            <div ref={containerRef} className="flex-1 overflow-y-scroll snap-y snap-mandatory scrollbar-hide h-full w-full">
                {isLoading && reels.length === 0 ? (
                    <div className="h-full flex flex-col items-center justify-center text-white gap-6">
                        <Loader2 className="h-12 w-12 animate-spin text-primary opacity-20" />
                        <p className="text-[10px] font-black uppercase tracking-[0.3em] opacity-40">Tuning Channels</p>
                    </div>
                ) : reels.length > 0 ? (
                    <>
                        {reels.map((reel, idx) => (
                            <div 
                                key={`reel-${reel.id}`} 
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
                                    name="load-more"
                                    className="rounded-full border-white/20 text-white font-black uppercase tracking-widest gap-2 h-14 px-8"
                                    onClick={() => fetchReels(false)}
                                    disabled={isFetchingMore}
                                >
                                    {isFetchingMore ? <Loader2 className="animate-spin h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                                    Sync More Nodes
                                </Button>
                            </div>
                        )}
                    </>
                ) : (
                    <div className="h-full flex flex-col items-center justify-center text-center p-12 text-muted-foreground gap-6">
                        <PlayCircle className="h-20 w-20 opacity-10 animate-pulse" />
                        <p className="text-lg font-black italic uppercase tracking-tighter text-white/40">Broadcasting Silent</p>
                        <Button onClick={() => router.push('/publish/reel')} name="share-first-reel" className="rounded-full font-black uppercase tracking-tighter border-primary text-primary hover:bg-primary/10 h-12 px-8">Share First Reel</Button>
                    </div>
                )}
            </div>
        </div>
    );
}