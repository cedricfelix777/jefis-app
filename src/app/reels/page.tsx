
'use client';

import { ReelCard } from "@/components/reel-card";
import { allReels } from "@/lib/reels-data";
import { useMemo, useState } from "react";
import { useUser, useCollection, useMemoFirebase } from "@/firebase";
import { collection, query, where, orderBy, limit } from "firebase/firestore";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Sparkles, Briefcase, PlayCircle } from "lucide-react";

/**
 * @fileOverview Optimized Reels Feed.
 * Mandates a category filter (Zen Mode) to comply with performance security rules.
 */

export default function ReelsPage() {
    const { user, firestore } = useUser();
    const [activeCategory, setActiveCategory] = useState<'business' | 'leisure'>('business');
    
    // Mandate category filter in query to comply with firestore.rules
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

    // Fallback to static data if Firestore is empty or loading
    const displayReels = useMemo(() => {
        if (firestoreReels && firestoreReels.length > 0) return firestoreReels;
        return allReels.filter(r => r.type === activeCategory);
    }, [firestoreReels, activeCategory]);

    return (
        <div className="h-[calc(100vh-16rem)] w-full max-w-md mx-auto flex flex-col overflow-hidden bg-black rounded-xl shadow-2xl relative">
            <div className="absolute top-4 left-1/2 -translate-x-1/2 z-20 w-[90%]">
                <Tabs value={activeCategory} onValueChange={(v) => setActiveCategory(v as any)} className="w-full">
                    <TabsList className="grid grid-cols-2 bg-black/40 backdrop-blur-md border border-white/20 h-10 p-1">
                        <TabsTrigger value="business" className="data-[state=active]:bg-primary data-[state=active]:text-white text-xs gap-2">
                            <Briefcase className="h-3 w-3"/> Business
                        </TabsTrigger>
                        <TabsTrigger value="leisure" className="data-[state=active]:bg-indigo-600 data-[state=active]:text-white text-xs gap-2">
                            <Sparkles className="h-3 w-3"/> Leisure
                        </TabsTrigger>
                    </TabsList>
                </Tabs>
            </div>

            <div className="flex-1 m-0 overflow-y-scroll snap-y snap-mandatory scrollbar-hide">
                {isLoading ? (
                    <div className="h-full flex flex-col items-center justify-center text-white gap-4">
                        <Loader2 className="h-10 w-10 animate-spin text-primary" />
                        <p className="text-xs font-bold uppercase tracking-widest opacity-60">Zen Mode: Loading {activeCategory}...</p>
                    </div>
                ) : displayReels.length > 0 ? (
                    displayReels.map(reel => (
                        <div key={`reel-${reel.id}`} className="h-full w-full snap-start snap-always overflow-hidden">
                            <ReelCard reel={reel as any} />
                        </div>
                    ))
                ) : (
                    <div className="h-full flex flex-col items-center justify-center text-center p-8 text-muted-foreground gap-4">
                        <PlayCircle className="h-16 w-16 opacity-20" />
                        <p className="text-sm font-medium">No {activeCategory} reels found in your region. 🌿</p>
                    </div>
                )}
            </div>
        </div>
    )
}

function Loader2({ className }: { className?: string }) {
    return (
        <svg
            xmlns="http://www.w3.org/2000/svg"
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className={cn("animate-spin", className)}
        >
            <path d="M21 12a9 9 0 1 1-6.219-8.56" />
        </svg>
    );
}
