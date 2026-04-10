'use client';

import { ReelCard } from "@/components/reel-card";
import { allReels } from "@/lib/reels-data";
import { useMemo, useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useUser, useCollection, useMemoFirebase } from "@/firebase";
import { collection } from "firebase/firestore";
import { Video, Users } from "lucide-react";

export default function ReelsPage() {
    const { user, firestore } = useUser();
    
    const followingCollectionRef = useMemoFirebase(() => {
        if (!user || !firestore) return null;
        return collection(firestore, 'users', user.uid, 'following');
    }, [firestore, user]);

    const { data: following } = useCollection(followingCollectionRef);
    const followingIds = useMemo(() => following?.map(f => f.id) || [], [following]);

    const forYouReels = useMemo(() => {
        return [...allReels].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    }, []);

    const followingReels = useMemo(() => {
        return allReels.filter(r => followingIds.includes(r.user.id))
            .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    }, [followingIds]);

    return (
        <div className="h-full w-full max-w-md mx-auto flex flex-col">
            <div className="p-4 bg-background/80 backdrop-blur-md sticky top-0 z-20">
                <Tabs defaultValue="for-you" className="w-full">
                    <TabsList className="grid w-full grid-cols-2 h-9">
                        <TabsTrigger value="for-you" className="text-xs">For You</TabsTrigger>
                        <TabsTrigger value="following" className="text-xs" disabled={!user}>Following</TabsTrigger>
                    </TabsList>
                    
                    <TabsContent value="for-you" className="mt-0 h-[calc(100vh-12rem)] snap-y snap-mandatory overflow-y-scroll scrollbar-hide">
                        {forYouReels.map(reel => (
                            <div key={`foryou-${reel.id}`} className="h-full snap-center flex items-center justify-center">
                                <ReelCard reel={reel} />
                            </div>
                        ))}
                    </TabsContent>

                    <TabsContent value="following" className="mt-0 h-[calc(100vh-12rem)] snap-y snap-mandatory overflow-y-scroll scrollbar-hide">
                        {followingReels.length > 0 ? followingReels.map(reel => (
                            <div key={`following-${reel.id}`} className="h-full snap-center flex items-center justify-center">
                                <ReelCard reel={reel} />
                            </div>
                        )) : (
                            <div className="h-full flex flex-col items-center justify-center text-center p-8 text-muted-foreground">
                                <Users className="h-12 w-12 mb-4 opacity-20" />
                                <p>Reels from people you follow will appear here.</p>
                            </div>
                        )}
                    </TabsContent>
                </Tabs>
            </div>
        </div>
    )
}
