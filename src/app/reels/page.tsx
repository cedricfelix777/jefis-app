'use client';

import dynamic from 'next/dynamic';
import { useFirebase } from "@/firebase";
import { collection, query, orderBy, limit, where, getDocs, startAfter, DocumentData, QueryDocumentSnapshot, or } from "firebase/firestore";
import { PlayCircle, Loader2, Sparkles, AlertCircle, Plus, ChevronDown, Video, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";
import { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from 'framer-motion';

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
 * Optimized with collection query and composite indexing for high-speed discovery.
 */
export default function ReelsPage() {
    const { firestore, user, isUserLoading } = useFirebase() || {};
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
        // 1. SDK and Auth Node Guard: Ensure Firestore is ready and Auth is initialized
        if (!firestore || isUserLoading) return;
        
        try {
            if (isInitial) {
                setIsLoading(true);
                setError(null);
                setLastVisible(null);
            } else {
                setIsFetchingMore(true);
            }

            const reelsRef = collection(firestore, 'reels');
            
            // High-Fidelity Query: Show ready reels OR the current user's own pending reels
            // Note: 'or' queries with 'orderBy' require careful indexing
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
            setError(null);
        } catch (err: any) {
            console.error("Reels Sync Failure:", err);
            setError(err.message?.includes('index') 
                ? "Ecosystem index node is being synchronized. Discovery is currently restricted. 🚧" 
                : "Ecosystem signal interrupted. Retrying transmission...");
            setHasMore(false);
        } finally {
            if (isInitial) setIsLoading(false);
            setIsFetchingMore(false);
        }
    }, [firestore, lastVisible, isUserLoading]);

    useEffect(() => {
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
                <p className="text-sm text-white/60 max-w-xs italic leading-relaxed">"{error}"</p>
                <Button onClick={() => fetchReels(true)} variant="outline" className="rounded-full h-12 px-8 font-black uppercase tracking-tighter border-white/20 text-white">Retry Link</Button>
            </div>
        );
    }

    return (
        <div className="fixed inset-0 bg-black z-0 flex flex-col overflow-hidden">
            {/* Top Overlay UI */}
            <div className="absolute top-20 left-1/2 -translate-x-1/2 z-40 flex items-center gap-2 bg-black/40 backdrop-blur-md px-4 py-1.5 rounded-full border border-white/10 pointer-events-none">
                <Sparkles className="h-3 w-3 text-primary animate-pulse" />
                <span className="text-[10px] font-black uppercase tracking-[0.2em] text-white">Direct Stream</span>
            </div>

            <div className="absolute top-20 right-4 z-40">
                <Button variant="ghost" size="icon" className="rounded-full bg-white/10 h-10 w-10 text-white backdrop-blur-md shadow-2xl" onClick={() => router.push('/publish/reel')}>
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
                    /* Immersive Empty State / "Reel Frame" Placeholder */
                    <div className="h-full w-full flex items-center justify-center p-6 md:p-12 animate-in fade-in duration-1000">
                        <div className="relative aspect-[9/16] h-full max-h-[85vh] w-full max-w-[450px] bg-zinc-950 rounded-[3rem] border-8 border-zinc-900 shadow-2xl flex flex-col items-center justify-center text-center p-12 gap-8 overflow-hidden group">
                            {/* Animated Background Pulse */}
                            <div className="absolute inset-0 bg-primary/5 animate-pulse group-hover:bg-primary/10 transition-colors" />
                            
                            <div className="relative z-10 space-y-6">
                                <div className="relative inline-block">
                                    <div className="h-24 w-24 rounded-[2rem] bg-primary/10 flex items-center justify-center mx-auto border border-primary/20 shadow-inner">
                                        <Video className="h-10 w-10 text-primary opacity-40 group-hover:opacity-100 transition-all" />
                                    </div>
                                    <div className="absolute -top-2 -right-2 bg-yellow-400 p-2 rounded-xl shadow-xl animate-bounce">
                                        <Zap className="h-4 w-4 text-black fill-current" />
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <h3 className="text-3xl font-black italic uppercase tracking-tighter text-white leading-none">Transmission <br/> Silent</h3>
                                    <p className="text-xs font-bold text-white/40 uppercase tracking-widest leading-relaxed">
                                        "Broadcast your first vertical loop to the ecosystem archives."
                                    </p>
                                </div>

                                <Button 
                                    onClick={() => router.push('/publish/reel')} 
                                    className="rounded-2xl font-black uppercase italic tracking-widest bg-primary text-white h-16 px-10 shadow-2xl shadow-primary/20 hover:scale-105 active:scale-95 transition-all w-full"
                                >
                                    Establish First Node
                                </Button>
                            </div>

                            {/* UI Mock Elements to look like a reel */}
                            <div className="absolute bottom-8 left-8 right-8 flex justify-between items-end opacity-20">
                                <div className="space-y-2 text-left">
                                    <div className="h-2 w-24 bg-white rounded" />
                                    <div className="h-2 w-16 bg-white rounded" />
                                </div>
                                <div className="space-y-4">
                                    <div className="h-8 w-8 rounded-full bg-white" />
                                    <div className="h-8 w-8 rounded-full bg-white" />
                                    <div className="h-8 w-8 rounded-full bg-white" />
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}

