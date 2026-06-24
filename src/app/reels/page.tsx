
'use client';

import dynamic from 'next/dynamic';
import { useFirebase } from "@/firebase";
import { collection, query, orderBy, limit, where, getDocs, startAfter, DocumentData, QueryDocumentSnapshot } from "firebase/firestore";
import { Loader2, Video, Zap, Plus, ChevronDown, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";
import { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from 'framer-motion';

const REELS_PER_PAGE = 5;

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
 * Synchronized with the 'reels' collection group for global discovery.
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
            
            // Fetch 'ready' reels and also the user's 'pending' reels for immediate feedback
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
            setError("Ecosystem signal interrupted. Check index or connectivity.");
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
            {/* Header Controls */}
            <motion.div 
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                className="absolute top-20 right-4 z-40"
            >
                <Button variant="ghost" size="icon" className="rounded-full bg-white/10 h-10 w-10 text-white backdrop-blur-md border border-white/10 shadow-2xl" onClick={() => router.push('/publish/reel')}>
                    <Plus className="h-5 w-5" />
                </Button>
            </motion.div>

            <div ref={containerRef} className="flex-1 overflow-y-scroll snap-y snap-mandatory scrollbar-hide h-full w-full">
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
                    <div className="h-full w-full flex items-center justify-center p-12 text-center text-white">
                        <div className="space-y-8 animate-in zoom-in-95 duration-500">
                            <div className="relative h-64 w-[180px] bg-white/5 rounded-[3rem] border-4 border-dashed border-white/10 flex flex-col items-center justify-center mx-auto shadow-2xl">
                                <Video className="h-16 w-16 text-white/10" />
                                <div className="absolute -bottom-4 bg-primary px-4 py-1.5 rounded-full shadow-xl">
                                    <Sparkles className="h-4 w-4 text-white animate-pulse" />
                                </div>
                            </div>
                            <div className="space-y-2">
                                <h3 className="text-3xl font-black italic uppercase tracking-tighter">Archive Empty</h3>
                                <p className="text-sm text-white/40 italic leading-relaxed px-12">
                                    "Ecosystem signal silent. Establish the first vertical transmission node."
                                </p>
                            </div>
                            <Button onClick={() => router.push('/publish/reel')} className="rounded-full h-16 px-12 font-black uppercase italic tracking-widest shadow-2xl bg-primary text-white transition-transform active:scale-95">
                                <Zap className="mr-2 h-6 w-6 fill-current" /> Initialize Reel
                            </Button>
                        </div>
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
