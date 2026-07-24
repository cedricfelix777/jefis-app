'use client';

import dynamic from 'next/dynamic';
import useSWRInfinite from 'swr/infinite';
import { useFirebase } from "@/firebase";
import { collection, query, orderBy, limit, where, getDocs, startAfter } from "firebase/firestore";
import { Loader2, ChevronDown, Plus, Video, Radio } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useRouter, useSearchParams } from "next/navigation";
import { useState, useEffect, useRef, useMemo } from "react";
import { m } from 'framer-motion';

const REELS_PER_PAGE = 10;

const ReelCard = dynamic(() => import('@/components/reel-card').then(mod => mod.ReelCard), {
  ssr: false,
  loading: () => (
    <div className="h-full w-full flex flex-col items-center justify-center bg-black">
        <Loader2 className="h-8 w-8 animate-spin text-primary opacity-80" />
        <p className="text-[8px] font-black uppercase tracking-widest text-white/20 mt-4">Syncing Video Buffer</p>
    </div>
  )
});

/**
 * @fileOverview High-Fidelity Reels Discovery Tab.
 * Standardized on deep-linking via ?id={reelId}.
 * Features: Infinite Scroll, Intersection Active State, and HLS Transcode verification.
 */
export default function ReelsPage() {
    const { firestore } = useFirebase() || {};
    const router = useRouter();
    const searchParams = useSearchParams();
    const targetReelId = searchParams.get('id');
    
    const containerRef = useRef<HTMLDivElement>(null);
    const [activeReelId, setActiveReelId] = useState<string | null>(null);

    const { data, size, setSize, isValidating } = useSWRInfinite(
        (index, previousPageData) => {
            if (!firestore) return null;
            if (previousPageData && !previousPageData.length) return null;
            return ['reels-stream-ready', index, targetReelId];
        },
        async ([_, index]) => {
            const reelsRef = collection(firestore!, 'reels');
            
            // DEEP LINKING SUPPORT: If id provided, fetch it specifically plus neighbors
            let q = query(reelsRef, where('status', '==', 'ready'), orderBy('createdAt', 'desc'), limit(REELS_PER_PAGE));
            
            if (index > 0) {
                const prevQ = query(reelsRef, where('status', '==', 'ready'), orderBy('createdAt', 'desc'), limit(index * REELS_PER_PAGE));
                const prevSnap = await getDocs(prevQ);
                const lastDoc = prevSnap.docs[prevSnap.docs.length - 1];
                if (lastDoc) q = query(q, startAfter(lastDoc));
            }

            const snap = await getDocs(q);
            return snap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        },
        { 
            revalidateFirstPage: false,
            persistSize: true,
            dedupingInterval: 30000 
        }
    );

    const reels = useMemo(() => data ? data.flat() : [], [data]);
    const hasMore = data && data[data.length - 1]?.length === REELS_PER_PAGE;

    useEffect(() => {
        if (!reels.length) return;

        // Auto-activate target reel from deep link
        if (targetReelId && reels.some(r => r.id === targetReelId)) {
            setActiveReelId(targetReelId);
            const targetEl = containerRef.current?.querySelector(`[data-reel-id="${targetReelId}"]`);
            if (targetEl) targetEl.scrollIntoView({ behavior: 'smooth' });
        }

        const observer = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting && entry.intersectionRatio >= 0.5) {
                    const id = entry.target.getAttribute('data-reel-id');
                    if (id && id !== activeReelId) {
                        setActiveReelId(id);
                    }
                }
            });
        }, { threshold: 0.5, rootMargin: '0px' });

        const elements = containerRef.current?.querySelectorAll('[data-reel-id]');
        elements?.forEach((el) => observer.observe(el));
        return () => observer.disconnect();
    }, [reels, activeReelId, targetReelId]);

    return (
        <div className="fixed inset-0 bg-black z-0 flex flex-col items-center justify-center overflow-hidden">
            <m.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="absolute top-20 right-4 z-40">
                <Button variant="ghost" size="icon" className="rounded-full bg-white/10 h-12 w-12 text-white backdrop-blur-md border border-white/10 shadow-2xl active:scale-90 transition-transform" onClick={() => router.push('/publish/reel')}>
                    <Plus className="h-6 w-6" />
                </Button>
            </m.div>

            <div className="absolute top-24 left-6 z-40 flex items-center gap-3 pointer-events-none opacity-60">
                <Radio className="h-4 w-4 text-red-600 animate-pulse" />
                <span className="text-[10px] font-black uppercase tracking-[0.3em] text-white">Discovery Stream</span>
            </div>

            <div ref={containerRef} className="flex-1 overflow-y-scroll snap-y snap-mandatory scrollbar-hide w-full bg-black">
                {!reels.length && isValidating ? (
                    <div className="h-full w-full flex flex-col items-center justify-center text-white gap-6">
                        <Loader2 className="h-12 w-12 animate-spin text-primary opacity-80" />
                        <p className="text-[10px] font-black uppercase tracking-[0.4em] opacity-60">Syncing Adaptive Stream</p>
                    </div>
                ) : (
                    <>
                        {reels.map((reel) => (
                            <div key={reel.id} data-reel-id={reel.id} className="h-full w-full snap-start snap-always flex-shrink-0 flex items-center justify-center bg-black">
                                <ReelCard reel={reel} isActive={activeReelId === reel.id} />
                            </div>
                        ))}
                        {hasMore && (
                            <div className="h-full w-full snap-start flex items-center justify-center bg-black p-8">
                                <Button variant="outline" className="rounded-full border-white/20 text-white font-black uppercase tracking-widest gap-2 h-14 px-8" onClick={() => setSize(size + 1)}>
                                    {isValidating ? <Loader2 className="animate-spin h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                                    Sync More Nodes
                                </Button>
                            </div>
                        )}
                        {!hasMore && reels.length > 0 && (
                            <div className="h-full w-full snap-start flex items-center justify-center text-white/20 italic text-xs uppercase font-black tracking-widest p-20">
                                Archive End Reached
                            </div>
                        )}
                        {!reels.length && !isValidating && (
                            <div className="h-full w-full flex flex-col items-center justify-center text-white/40 gap-4">
                                <Video className="h-12 w-12 opacity-10" />
                                <p className="text-xs font-black uppercase tracking-widest">No active reels discovered</p>
                                <Button variant="link" className="text-primary font-black uppercase italic" onClick={() => router.push('/publish/reel')}>Publish First Reel</Button>
                            </div>
                        )}
                    </>
                )}
            </div>
        </div>
    );
}
