'use client';

import { ReelCard } from "@/components/reel-card";
import { allReels } from "@/lib/reels-data";
import { useMemo } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useUser, useCollection, useMemoFirebase } from "@/firebase";
import { collection } from "firebase/firestore";
import { Users } from "lucide-react";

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
        <div className="h-[calc(100vh-10rem)] w-full max-w-md mx-auto flex flex-col overflow-hidden">
            <Tabs defaultValue="for-you" className="flex-1 flex flex-col">
                <div className="p-4 bg-background/80 backdrop-blur-md z-20 border-b">
                    <TabsList className="grid w-full grid-cols-2 h-9">
                        <TabsTrigger value="for-you" className="text-xs font-bold">For You</TabsTrigger>
                        <TabsTrigger value="following" className="text-xs font-bold" disabled={!user}>Following</TabsTrigger>
                    </TabsList>
                </div>
                
                <TabsContent value="for-you" className="flex-1 m-0 overflow-y-scroll snap-y snap-mandatory scrollbar-hide">
                    {forYouReels.map(reel => (
                        <div key={`foryou-${reel.id}`} className="h-full snap-start snap-always">
                            <ReelCard reel={reel} />
                        </div>
                    ))}
                </TabsContent>

                <TabsContent value="following" className="flex-1 m-0 overflow-y-scroll snap-y snap-mandatory scrollbar-hide">
                    {followingReels.length > 0 ? followingReels.map(reel => (
                        <div key={`following-${reel.id}`} className="h-full snap-start snap-always">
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
    )
}
