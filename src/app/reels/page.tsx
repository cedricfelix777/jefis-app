'use client';

import dynamic from 'next/dynamic';
import { useFirebase } from "@/firebase";
import { collection, query, orderBy, limit, where, getDocs, startAfter, DocumentData, QueryDocumentSnapshot } from "firebase/firestore";
import { Loader2, Sparkles, AlertCircle, Plus, ChevronDown, Video, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";
import { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from 'framer-motion';

const REELS_PER_PAGE = 5;

// Dynamic import for ReelCard to lazy-load hls.js and heavy UI nodes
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
 * Optimized with Vertical Snap-Scrolling and adaptive UI layers.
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
        if (!firestore) return;
        
        try {
            if (isInitial) {
                setIsLoading(true);
                setError(null);
                setLastVisible(null);
            } else {
                setIsFetchingMore(true);
            }

            const reelsRef = collection(firestore, 'reels');
            
            // Fetch high-fidelity ready nodes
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
            setError("Ecosystem signal interrupted. Retrying transmission...");
            setHasMore(false);
        } finally {
            if (isInitial) setIsLoading(false);
            setIsFetchingMore(false);
        }
    }, [firestore, lastVisible]);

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
            <motion.div 
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                className="absolute top-20 left-1/2 -translate-x-1/2 z-40 flex items-center gap-2 bg-black/40 backdrop-blur-md px-4 py-1.5 rounded-full border border-white/10 pointer-events-none"
            >
                <Sparkles className="h-3 w-3 text-primary animate-pulse" />
                <span className="text-[10px] font-black uppercase tracking-[0.2em] text-white">Direct Stream</span>
            </motion.div>

            <motion.div 
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                className="absolute top-20 right-4 z-40"
            >
                <Button variant="ghost" size="icon" className="rounded-full bg-white/10 h-10 w-10 text-white backdrop-blur-md shadow-2xl border border-white/10" onClick={() => router.push('/publish/reel')}>
                    <Plus className="h-5 w-5" />
                </Button>
            </motion.div>

            <div ref={containerRef} className="flex-1 overflow-y-scroll snap-y snap-mandatory scrollbar-hide h-full w-full">
                {isLoading && reels.length === 0 ? (
                    <div className="h-full flex flex-col items-center justify-center text-white gap-6">
                        <Loader2 className="h-12 w-12 animate-spin text-primary opacity-20" />
                        <p className="text-[10px] font-black uppercase tracking-[0.3em] opacity-40">Tuning Channels</p>
                    </div>
                ) : reels.length > 0 ? (
                    <>
                        {reels.map((reel) => (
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
                    <div className="h-full w-full flex items-center justify-center p-0 animate-in fade-in duration-1000">
                        <div className="relative h-full w-full bg-zinc-950 flex flex-col items-center justify-center text-center p-12 gap-8 overflow-hidden group">
                            {/* Neural Grid Overlay */}
                            <div className="absolute inset-0 opacity-10 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')]" />
                            <div className="absolute inset-0 bg-gradient-to-b from-primary/10 via-transparent to-black" />
                            
                            <div className="relative z-10 space-y-8">
                                <motion.div 
                                    animate={{ scale: [1, 1.05, 1] }}
                                    transition={{ duration: 4, repeat: Infinity }}
                                    className="relative inline-block"
                                >
                                    <div className="h-32 w-32 rounded-[2.5rem] bg-primary/10 flex items-center justify-center mx-auto border-2 border-primary/20 shadow-[0_0_50px_rgba(217,72,15,0.2)] backdrop-blur-md">
                                        <Video className="h-14 w-14 text-primary opacity-60" />
                                    </div>
                                    <div className="absolute -top-3 -right-3 bg-yellow-400 p-2.5 rounded-2xl shadow-xl animate-bounce">
                                        <Zap className="h-5 w-5 text-black fill-current" />
                                    </div>
                                </motion.div>

                                <div className="space-y-4">
                                    <h3 className="text-5xl font-black italic uppercase tracking-tighter text-white leading-none">Transmission <br/> Silent</h3>
                                    <p className="text-sm font-bold text-white/40 uppercase tracking-[0.2em] leading-relaxed max-w-xs mx-auto italic">
                                        "Archive your first immersive vertical node to activate this channel."
                                    </p>
                                </div>

                                <Button 
                                    onClick={() => router.push('/publish/reel')} 
                                    className="rounded-2xl font-black uppercase italic tracking-widest bg-primary text-white h-20 px-12 text-xl shadow-[0_20px_50px_rgba(217,72,15,0.3)] hover:scale-105 active:scale-95 transition-all w-full max-w-sm"
                                >
                                    Initialize First Reel
                                </Button>
                            </div>

                            {/* UI Mock Interface */}
                            <div className="absolute bottom-12 left-8 right-8 flex justify-between items-end opacity-20 pointer-events-none">
                                <div className="space-y-3 text-left">
                                    <div className="h-4 w-32 bg-white rounded-lg" />
                                    <div className="h-3 w-24 bg-white/60 rounded-lg" />
                                    <div className="h-3 w-48 bg-white/40 rounded-lg" />
                                </div>
                                <div className="flex flex-col gap-6">
                                    <div className="h-10 w-10 rounded-full border-2 border-white" />
                                    <div className="h-10 w-10 rounded-full border-2 border-white" />
                                    <div className="h-10 w-10 rounded-full border-2 border-white" />
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
