'use client';

import dynamic from 'next/dynamic';
import { useFirebase } from "@/firebase";
import { collection, query, orderBy, limit, where, getDocs, startAfter, DocumentData, QueryDocumentSnapshot } from "firebase/firestore";
import { Loader2, Video, Zap, Plus, ChevronDown, Sparkles, Radio, MessageSquare, ShieldCheck, ArrowRight, Info } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";
import { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from 'framer-motion';

const REELS_PER_PAGE = 10;

// Optimized Dynamic Import for the heavy video engine
const ReelCard = dynamic(() => import('@/components/reel-card').then(mod => mod.ReelCard), {
  ssr: false,
  loading: () => (
    <div className="h-full w-full flex flex-col items-center justify-center bg-black">
        <Loader2 className="h-8 w-8 animate-spin text-primary opacity-20" />
        <p className="text-[8px] font-black uppercase tracking-widest text-white/20 mt-4">Syncing Video Buffer</p>
    </div>
  )
});

/**
 * @fileOverview High-Fidelity Vertical Discovery Feed.
 * Optimized with intersection observers and strict deferral to ensure TBT < 200ms.
 */
export default function ReelsPage() {
    const firebase = useFirebase();
    const firestore = firebase?.firestore;
    const isUserLoading = firebase?.isUserLoading;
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
                if (isInitial) {
                  setReels(newItems);
                  if (newItems.length > 0) setActiveReelId(newItems[0].id);
                } else {
                  setReels(prev => [...prev, ...newItems]);
                }
                
                setLastVisible(snapshot.docs[snapshot.docs.length - 1]);
                setHasMore(snapshot.docs.length === REELS_PER_PAGE);
            }
        } catch (err: any) {
            console.error("Reels Sync Failure:", err);
            setError("Ecosystem indexing in progress. 🌿");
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
                    if (entry.isIntersecting && entry.intersectionRatio >= 0.6) {
                        const id = entry.target.getAttribute('data-reel-id');
                        if (id && id !== activeReelId) {
                          setActiveReelId(id);
                          // Clear memory of non-active reels if needed (Advanced Node logic)
                        }
                    }
                });
            },
            { threshold: 0.6 }
        );

        const elements = containerRef.current?.querySelectorAll('[data-reel-id]');
        elements?.forEach((el) => observer.observe(el));

        return () => observer.disconnect();
    }, [reels, activeReelId]);

    if (!mounted) return null; 

    return (
        <div className="fixed inset-0 bg-black z-0 flex flex-col overflow-hidden">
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
                    <div className="h-full w-full flex items-center justify-center p-6 text-center text-white bg-zinc-950">
                        <motion.div 
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="max-w-sm w-full space-y-12"
                        >
                            <div className="relative aspect-[9/16] w-[240px] mx-auto bg-white/5 rounded-[3rem] border-4 border-dashed border-primary/20 flex flex-col items-center justify-center shadow-[0_0_50px_rgba(var(--primary),0.1)] overflow-hidden group">
                                <div className="absolute inset-0 bg-gradient-to-b from-transparent via-black/20 to-black/60" />
                                <div className="relative z-10 space-y-6">
                                    <div className="relative h-20 w-20 mx-auto">
                                        <Radio className="h-20 w-20 text-white/5" />
                                        <div className="absolute inset-0 flex items-center justify-center">
                                            <Zap className="h-8 w-8 text-primary animate-pulse" />
                                        </div>
                                    </div>
                                    <div className="space-y-3 px-6">
                                        <p className="text-[10px] font-black uppercase tracking-[0.4em] text-primary leading-none">Broadcasting Silent</p>
                                        <p className="text-[11px] font-bold text-white/60 uppercase leading-relaxed tracking-tighter">
                                            The global discovery feed is waiting for its first transmission.
                                        </p>
                                    </div>
                                </div>
                            </div>

                            <div className="space-y-6">
                                <h3 className="text-4xl font-black italic uppercase tracking-tighter">Discovery Hub</h3>
                                <p className="text-sm text-white/60 font-medium leading-relaxed italic px-8">
                                    "This section aggregates high-fidelity vertical video nodes. Currently, there is no data to display."
                                </p>
                            </div>

                            <Button 
                                onClick={() => router.push('/publish/reel')} 
                                className="w-full h-18 rounded-[2rem] text-2xl font-black uppercase italic tracking-widest shadow-2xl bg-primary text-white"
                            >
                                <Plus className="mr-2 h-7 w-7" /> Publish First Reel
                            </Button>
                        </motion.div>
                    </div>
                )}
            </div>
        </div>
    );
}
