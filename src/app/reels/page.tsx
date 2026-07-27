'use client';

import React, { useState, useEffect, useRef, useMemo } from 'react';
import dynamic from 'next/dynamic';
import useSWRInfinite from 'swr/infinite';
import { useFirebase } from "@/firebase";
import { collection, query, orderBy, limit, where, getDocs, startAfter } from "firebase/firestore";
import { Loader2, Plus, Radio, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useRouter, useSearchParams } from "next/navigation";
import { m, AnimatePresence } from 'framer-motion';

const REELS_PER_PAGE = 10;

const ReelCard = dynamic(() => import('@/components/reel-card').then(mod => mod.ReelCard), {
  ssr: false,
  loading: () => (
    <div className="h-full w-full flex flex-col items-center justify-center bg-black">
        <Loader2 className="h-8 w-8 animate-spin text-primary opacity-20" />
    </div>
  )
});

/**
 * @fileOverview High-Fidelity Reels Discovery Feed.
 * Implements [Previous, Active, Next] DOM window virtualization for RAM stability.
 * Strictly enforces 9:16 snap scrolling.
 */
export default function ReelsPage() {
    const { firestore } = useFirebase() || {};
    const router = useRouter();
    const searchParams = useSearchParams();
    const targetReelId = searchParams.get('id');
    
    const containerRef = useRef<HTMLDivElement>(null);
    const [activeIndex, setActiveIndex] = useState(0);

    const { data, size, setSize, isValidating } = useSWRInfinite(
        (index, previousPageData) => {
            if (!firestore) return null;
            if (previousPageData && !previousPageData.length) return null;
            return ['reels-infinite-stream', index, targetReelId];
        },
        async ([_, index]) => {
            const reelsRef = collection(firestore!, 'reels');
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

    // Intersection Pulse: Determine active node via scrolling coordinates
    useEffect(() => {
        if (!reels.length || !containerRef.current) return;

        const observer = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting && entry.intersectionRatio >= 0.6) {
                    const indexAttr = entry.target.getAttribute('data-index');
                    if (indexAttr !== null) {
                        const idx = parseInt(indexAttr);
                        setActiveIndex(idx);
                        
                        // Infinite Scroll: Load more nodes as we approach the end
                        if (idx >= reels.length - 3 && !isValidating) {
                            setSize(size + 1);
                        }
                    }
                }
            });
        }, { threshold: 0.6 });

        const items = containerRef.current.querySelectorAll('[data-reel-node]');
        items.forEach(item => observer.observe(item));

        return () => observer.disconnect();
    }, [reels, isValidating, size, setSize]);

    return (
        <div className="fixed inset-0 bg-black z-0 flex flex-col items-center justify-center overflow-hidden">
            {/* Global Interface Overlays */}
            <div className="absolute top-20 left-6 z-[100] flex items-center gap-3 pointer-events-none drop-shadow-lg">
                <Radio className="h-4 w-4 text-red-600 animate-pulse" />
                <span className="text-[10px] font-black uppercase tracking-[0.4em] text-white">Discovery Stream</span>
            </div>

            <div className="absolute top-20 right-6 z-[100] flex flex-col gap-4">
                <Button 
                    variant="ghost" 
                    size="icon" 
                    className="rounded-full bg-black/40 text-white backdrop-blur-xl border border-white/10 shadow-2xl active:scale-90 transition-transform" 
                    onClick={() => router.push('/publish/reel')}
                >
                    <Plus className="h-6 w-6" />
                </Button>
            </div>

            {/* Virtualized Snap Container */}
            <div 
                ref={containerRef} 
                className="flex-1 overflow-y-scroll snap-y snap-mandatory scrollbar-hide w-full bg-black h-[100dvh]"
            >
                {!reels.length && isValidating ? (
                    <div className="h-full w-full flex flex-col items-center justify-center text-white gap-6">
                        <Loader2 className="h-10 w-10 animate-spin text-primary" />
                        <p className="text-[10px] font-black uppercase tracking-[0.4em] opacity-40">Synchronizing Loop</p>
                    </div>
                ) : (
                    reels.map((reel, idx) => {
                        // [PREVIOUS, ACTIVE, NEXT] DOM Isolation Logic
                        // Only render the video engine for adjacent nodes to save RAM/GPU.
                        const isNodeHydrated = Math.abs(idx - activeIndex) <= 1;

                        return (
                            <div 
                                key={reel.id} 
                                data-reel-node 
                                data-index={idx}
                                className="h-full w-full snap-start snap-always flex-shrink-0 flex items-center justify-center bg-black relative"
                            >
                                {isNodeHydrated ? (
                                    <ReelCard reel={reel} isActive={activeIndex === idx} />
                                ) : (
                                    <div className="h-full w-full bg-zinc-950 flex items-center justify-center">
                                        <Loader2 className="h-6 w-6 animate-spin text-white/5" />
                                    </div>
                                )}
                            </div>
                        );
                    })
                )}
            </div>
        </div>
    );
}
