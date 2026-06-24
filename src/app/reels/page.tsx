
'use client';

import dynamic from 'next/dynamic';
import { useFirebase } from "@/firebase";
import { collection, query, orderBy, limit, where, getDocs, startAfter, DocumentData, QueryDocumentSnapshot } from "firebase/firestore";
import { Loader2, Video, Zap, Plus, ChevronDown, Sparkles, Radio, MessageSquare, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";
import { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from 'framer-motion';

const REELS_PER_PAGE = 10;

const ReelCard = dynamic(() => import('@/components/reel-card').then(mod => mod.ReelCard), {
  ssr: false,
  loading: () => (
    <div className="h-full w-full flex items-center justify-center bg-black">
        <Loader2 className="h-8 w-8 animate-spin text-primary opacity-20" />
    </div>
  )
});

/**
 * @fileOverview High-Fidelity Vertical Discovery Feed.
 * Synchronized with the 'reels' collection for global discovery.
 * Hardened for production hosting with robust error boundaries.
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
            
            // Production Query: Fetches ready transmissions
            // Note: Your own 'pending' reels are also visible for immediate feedback
            let q = query(
                reelsRef,
                where('status', 'in', ['ready', 'pending']),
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
        } catch (err: any) {
            console.error("Reels Sync Failure:", err);
            // Gracefully handle missing index errors by presenting fallback
            if (err.code === 'failed-precondition') {
                setError("Ecosystem indexing in progress. Try again in 60s.");
            } else {
                setError("Signal interrupted. Check connectivity.");
            }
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
                    if (entry.isIntersecting && entry.intersectionRatio >= 0.7) {
                        const id = entry.target.getAttribute('data-reel-id');
                        setActiveReelId(id);
                    }
                });
            },
            { threshold: 0.7 }
        );

        const elements = containerRef.current?.querySelectorAll('[data-reel-id]');
        elements?.forEach((el) => observer.observe(el));

        return () => observer.disconnect();
    }, [reels]);

    if (!mounted) return null; 

    return (
        <div className="fixed inset-0 bg-black z-0 flex flex-col overflow-hidden">
            {/* Immersive Top Controls */}
            <motion.div 
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                className="absolute top-20 right-4 z-40"
            >
                <Button variant="ghost" size="icon" className="rounded-full bg-white/10 h-10 w-10 text-white backdrop-blur-md border border-white/10 shadow-2xl" onClick={() => router.push('/publish/reel')}>
                    <Plus className="h-5 w-5" />
                </Button>
            </motion.div>

            <div ref={containerRef} className="flex-1 overflow-y-scroll snap-y snap-mandatory scrollbar-hide h-full w-full bg-black">
                {isLoading && reels.length === 0 ? (
                    <div className="h-full flex flex-col items-center justify-center text-white gap-6">
                        <Loader2 className="h-12 w-12 animate-spin text-primary opacity-20" />
                        <p className="text-[10px] font-black uppercase tracking-[0.3em] opacity-40">Synchronizing Discovery Stream</p>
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
                    <div className="h-full w-full flex items-center justify-center p-6 text-center text-white">
                        <motion.div 
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="max-w-xs w-full space-y-10"
                        >
                            {/* Readily Frame Placeholder */}
                            <div className="relative aspect-[9/16] w-[220px] mx-auto bg-white/5 rounded-[3rem] border-4 border-dashed border-white/10 flex flex-col items-center justify-center shadow-2xl overflow-hidden group">
                                <div className="absolute inset-0 bg-gradient-to-b from-transparent to-black/40" />
                                <div className="relative z-10 space-y-6">
                                    <div className="relative h-16 w-16 mx-auto">
                                        <Radio className="h-16 w-16 text-white/5" />
                                        <div className="absolute inset-0 flex items-center justify-center">
                                            <Zap className="h-6 w-6 text-primary animate-pulse" />
                                        </div>
                                    </div>
                                    <div className="space-y-2">
                                        <p className="text-[10px] font-black uppercase tracking-[0.3em] text-primary">Transmission Silent</p>
                                        <p className="text-[10px] font-bold text-white/40 uppercase leading-relaxed">Establishing connection to the global community...</p>
                                    </div>
                                </div>

                                {/* Ghost UI Elements */}
                                <div className="absolute right-3 bottom-20 flex flex-col gap-4 opacity-20">
                                    <div className="h-8 w-8 rounded-full bg-white/40" />
                                    <div className="h-8 w-8 rounded-full bg-white/40" />
                                    <div className="h-8 w-8 rounded-full bg-white/40" />
                                </div>
                                <div className="absolute bottom-6 left-4 flex items-center gap-2 opacity-20">
                                    <div className="h-6 w-6 rounded-full bg-white/40" />
                                    <div className="h-2 w-20 rounded bg-white/40" />
                                </div>
                            </div>

                            <div className="space-y-4">
                                <h3 className="text-3xl font-black italic uppercase tracking-tighter">No Active Signals</h3>
                                <div className="bg-white/5 p-6 rounded-[2rem] border border-white/10 space-y-3">
                                    <div className="flex items-start gap-3 text-left">
                                        <div className="h-6 w-6 rounded-lg bg-primary/20 flex items-center justify-center shrink-0"><Sparkles className="h-3.5 w-3.5 text-primary" /></div>
                                        <p className="text-[10px] font-medium leading-relaxed italic text-white/60">"Be the pioneer. Publish the first immersive vertical moment to initialize this channel."</p>
                                    </div>
                                    <div className="flex items-start gap-3 text-left">
                                        <div className="h-6 w-6 rounded-lg bg-green-500/20 flex items-center justify-center shrink-0"><ShieldCheck className="h-3.5 w-3.5 text-green-500" /></div>
                                        <p className="text-[10px] font-medium leading-relaxed italic text-white/60">"Uploads are high-precision verified and processed for global delivery."</p>
                                    </div>
                                </div>
                            </div>

                            <Button 
                                onClick={() => router.push('/publish/reel')} 
                                className="w-full h-16 rounded-[1.8rem] text-xl font-black uppercase italic tracking-widest shadow-2xl bg-primary text-white group"
                            >
                                <Zap className="mr-2 h-6 w-6 fill-current group-hover:scale-110 transition-transform" /> 
                                Initialize First Reel
                            </Button>
                            
                            <p className="text-[8px] font-black uppercase tracking-[0.4em] opacity-20">Secure Discovery Protocol V2.1</p>
                        </motion.div>
                    </div>
                )}
            </div>

            {/* Navigation Hint */}
            <AnimatePresence>
                {reels.length > 0 && activeReelId === reels[0].id && (
                    <motion.div 
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="absolute bottom-24 left-1/2 -translate-x-1/2 pointer-events-none z-40"
                    >
                        <div className="flex flex-col items-center gap-2 opacity-40">
                             <span className="text-[8px] font-black uppercase tracking-[0.3em] text-white">Swipe Up</span>
                             <ChevronDown className="h-4 w-4 text-white animate-bounce" />
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
