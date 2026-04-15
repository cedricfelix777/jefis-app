'use client';

import { ReelCard } from "@/components/reel-card";
import { allReels } from "@/lib/reels-data";
import { useMemo } from "react";
import { useUser, useCollection, useMemoFirebase } from "@/firebase";
import { collection } from "firebase/firestore";

/**
 * @fileOverview The unified Reels feed.
 * Automatically combines content from followed users and popular recommendations.
 * Optimized for full-screen immersive scrolling.
 */

export default function ReelsPage() {
    const { user, firestore } = useUser();
    
    // Fetch following list to personalize the automatic feed
    const followingCollectionRef = useMemoFirebase(() => {
        if (!user || !firestore) return null;
        return collection(firestore, 'users', user.uid, 'following');
    }, [firestore, user]);

    const { data: following } = useCollection(followingCollectionRef);
    const followingIds = useMemo(() => following?.map(f => f.id) || [], [following]);

    // Create an automatic unified feed
    const combinedReels = useMemo(() => {
        return [...allReels].sort((a, b) => {
            // Personalization Logic:
            // 1. Check if the user follows the creator
            const aFollowed = followingIds.includes(a.user.id);
            const bFollowed = followingIds.includes(b.user.id);
            
            // Prioritize followed users at the top of the feed
            if (aFollowed && !bFollowed) return -1;
            if (!aFollowed && bFollowed) return 1;
            
            // Secondarily sort by newest first
            return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
        });
    }, [followingIds]);

    return (
        /* 
           Height calculation:
           100vh - Header (4rem/64px) - BottomNav (4rem/64px) - Layout pt-40 (10rem) + layout padding adjustment
           Since layout.tsx has pt-40 and pb-24, we want to fill that exactly.
        */
        <div className="h-[calc(100vh-16rem)] w-full max-w-md mx-auto flex flex-col overflow-hidden bg-black rounded-xl shadow-2xl relative">
            <div className="flex-1 m-0 overflow-y-scroll snap-y snap-mandatory scrollbar-hide">
                {combinedReels.length > 0 ? (
                    combinedReels.map(reel => (
                        <div key={`reel-${reel.id}`} className="h-full w-full snap-start snap-always overflow-hidden">
                            <ReelCard reel={reel} />
                        </div>
                    ))
                ) : (
                    <div className="h-full flex items-center justify-center text-center p-8 text-muted-foreground">
                        <p>No reels available at the moment. Check back soon! 🌿</p>
                    </div>
                )}
            </div>
        </div>
    )
}
