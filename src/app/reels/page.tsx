
'use client';

import { ReelCard } from "@/components/reel-card";
import { allReels } from "@/lib/reels-data";
import { useMemo, useState } from "react";
import { useUser, useCollection, useMemoFirebase } from "@/firebase";
import { collection, query, where, orderBy, limit } from "firebase/firestore";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Sparkles, Briefcase, PlayCircle, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * @fileOverview Optimized Reels Feed.
 * Implements a vertical full-screen experience with snapping and category filtering.
 */

export default function ReelsPage() {
    const { firestore } = useUser();
    const [activeCategory, setActiveCategory] = useState<'business' | 'leisure'>('business');
    
    const reelsQuery = useMemoFirebase(() => {
        if (!firestore) return null;
        return query(
            collection(firestore, 'reels'),
            where('category', '==', activeCategory),
            orderBy('createdAt', 'desc'),
            limit(10)
        );
    }, [firestore, activeCategory]);

    const { data: firestoreReels, isLoading } = useCollection(reelsQuery);

    const displayReels = useMemo(() => {
        if (firestoreReels && firestoreReels.length > 0) return firestoreReels;
        return allReels.filter(r => r.type === activeCategory);
    }, [firestoreReels, activeCategory]);

    return (
        <div className="h-[calc(100vh-16.5rem)] w-full max-w-lg mx-auto flex flex-col overflow-hidden bg-black md:rounded-3xl shadow-2xl relative border-x border-white/5">
            {/* Category Navigation Overlay */}
            <div className="absolute top-6 left-0 right-0 z-30 flex justify-center px-4 pointer-events-none">
                <Tabs value={activeCategory} onValueChange={(v) => setActiveCategory(v as any)} className="w-full max-w-xs pointer-events-auto">
                    <TabsList className="grid grid-cols-2 bg-black/40 backdrop-blur-xl border border-white/10 h-11 p-1 rounded-full shadow-2xl">
                        <TabsTrigger value="business" className="rounded-full data-[state=active]:bg-primary data-[state=active]:text-white text-[10px] uppercase font-black tracking-widest gap-2 transition-all">
                            <Briefcase className="h-3 w-3"/> Business
                        </TabsTrigger>
                        <TabsTrigger value="leisure" className="rounded-full data-[state=active]:bg-indigo-600 data-[state=active]:text-white text-[10px] uppercase font-black tracking-widest gap-2 transition-all">
                            <Sparkles className="h-3 w-3"/> Leisure
                        </TabsTrigger>
                    </TabsList>
                </Tabs>
            </div>

            {/* Vertical Scroll Container */}
            <div className="flex-1 overflow-y-scroll snap-y snap-mandatory scrollbar-hide">
                {isLoading ? (
                    <div className="h-full flex flex-col items-center justify-center text-white gap-6">
                        <div className="relative">
                            <Loader2 className="h-12 w-12 animate-spin text-primary" />
                            <div className="absolute inset-0 blur-xl bg-primary/20 animate-pulse" />
                        </div>
                        <p className="text-[10px] font-black uppercase tracking-[0.3em] opacity-40">Connecting to {activeCategory}...</p>
                    </div>
                ) : displayReels.length > 0 ? (
                    displayReels.map(reel => (
                        <div key={`reel-${reel.id}`} className="h-full w-full snap-start snap-always">
                            <ReelCard reel={reel as any} />
                        </div>
                    ))
                ) : (
                    <div className="h-full flex flex-col items-center justify-center text-center p-12 text-muted-foreground gap-6">
                        <PlayCircle className="h-20 w-20 opacity-10 animate-pulse" />
                        <div className="space-y-1">
                            <p className="text-lg font-black italic tracking-tighter uppercase text-white/40">No Reels Found</p>
                            <p className="text-xs font-medium opacity-60">Be the first to share a {activeCategory} reel!</p>
                        </div>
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
    )
}
