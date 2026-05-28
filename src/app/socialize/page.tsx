'use client';

import { SocialPostCard } from "@/components/social-post-card";
import { ReelsRow } from "@/components/reels-row";
import React, { useMemo, useState, useEffect, useCallback } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { 
    MapPin, 
    Users, 
    Handshake, 
    Check, 
    Loader2, 
    Sparkles, 
    MessageSquare,
    PlusCircle,
    ChevronDown,
    Info,
    X,
    Globe,
    UserPlus,
    Calendar,
    Zap,
    Building
} from "lucide-react";
import { useFirebase, useCollection, useMemoFirebase } from "@/firebase";
import { collection, query, orderBy, limit, doc, serverTimestamp, deleteDoc, setDoc, getDocs, startAfter, DocumentData, QueryDocumentSnapshot, where } from "firebase/firestore";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { products } from "@/lib/data";
import { RelativeTime } from "@/components/relative-time";
import { cn } from "@/lib/utils";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
    DropdownMenuSeparator,
    DropdownMenuLabel,
} from "@/components/ui/dropdown-menu";
import { UserCard } from "@/components/UserCard";
import { StoriesBar } from "@/components/stories-bar";
import { useLocalStorage } from "@/hooks/use-local-storage";
import { events } from "@/lib/events-data";
import { EventCard } from "@/components/event-card";
import { SkeletonLoader } from "@/components/SkeletonLoader";

const POSTS_PER_PAGE = 20;

export default function SocializePage() {
    const searchParams = useSearchParams();
    const router = useRouter();
    const { toast } = useToast();
    const { user, firestore } = useFirebase();
    
    // Pagination State
    const [posts, setPosts] = useState<any[]>([]);
    const [lastVisible, setLastVisible] = useState<QueryDocumentSnapshot<DocumentData> | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isFetchingMore, setIsFetchingMore] = useState(false);
    const [hasMore, setHasMore] = useState(true);
    const [activeTab, setActiveTab] = useState('global');

    const fetchPosts = useCallback(async (isInitial = false) => {
        if (!firestore) return;
        
        try {
            if (isInitial) setIsLoading(true);
            else setIsFetchingMore(true);

            const postsRef = collection(firestore, 'socialPosts');
            let q = query(postsRef, orderBy('createdAt', 'desc'), limit(POSTS_PER_PAGE));

            if (!isInitial && lastVisible) {
                q = query(q, startAfter(lastVisible));
            }

            const snapshot = await getDocs(q);
            
            if (snapshot.empty) {
                if (isInitial) setPosts([]);
                setHasMore(false);
            } else {
                const newItems = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
                if (isInitial) setPosts(newItems);
                else setPosts(prev => [...prev, ...newItems]);
                
                setLastVisible(snapshot.docs[snapshot.docs.length - 1]);
                setHasMore(snapshot.docs.length === POSTS_PER_PAGE);
            }
        } catch (err) {
            console.error("Social Sync Error:", err);
            toast({ variant: 'destructive', title: "Archive Sync Failed" });
        } finally {
            setIsLoading(false);
            setIsFetchingMore(false);
        }
    }, [firestore, lastVisible, toast]);

    useEffect(() => {
        fetchPosts(true);
    }, [fetchPosts]);

    const followingCollectionRef = useMemoFirebase(() => {
        if (!user || !firestore) return null;
        return collection(firestore, 'users', user.uid, 'following');
    }, [firestore, user]);
    const { data: followingList } = useCollection(followingCollectionRef);

    const followingIds = useMemo(() => followingList?.map(f => f.id) || [], [followingList]);

    // Enhanced Suggestions Logic: Fetch 8 random users who are NOT followed
    const suggestionsQuery = useMemoFirebase(() => {
        if (!firestore) return null;
        return query(collection(firestore, 'users'), limit(15));
    }, [firestore]);
    const { data: suggestedNodes } = useCollection(suggestionsQuery);

    const suggestedUsers = useMemo(() => {
        if (!suggestedNodes) return [];
        return suggestedNodes
            .filter(n => n.id !== user?.uid && !followingIds.includes(n.id))
            .slice(0, 8)
            .map(n => ({
                id: n.id,
                displayName: n.displayName || 'Member',
                avatarUrl: n.profilePictureUrl || n.photoURL || '',
                location: n.city || 'Ecosystem'
            }));
    }, [suggestedNodes, user?.uid, followingIds]);

    return (
      <div className="container max-w-xl mx-auto py-8 px-4 pb-32">
        <div className="flex justify-between items-start mb-8">
            <div className="flex flex-col gap-1">
                <h1 className="text-4xl font-headline font-bold text-primary flex items-center gap-3">
                    Socialize
                    <Handshake className="h-8 w-8 text-primary/40" />
                </h1>
                <p className="text-xs text-muted-foreground font-bold uppercase tracking-widest">Community Hub</p>
            </div>

            <DropdownMenu>
                <DropdownMenuTrigger asChild>
                    <Button variant="outline" className="rounded-full gap-2 border-primary/20 h-11 px-5 hover:bg-primary/5">
                        <MessageSquare className="h-4 w-4 text-primary" />
                        <span className="text-xs font-black uppercase tracking-tighter">Connect</span>
                    </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-72 rounded-[2rem] p-3 shadow-2xl">
                    <DropdownMenuLabel className="text-[10px] font-black uppercase opacity-40 ml-2">Interaction Hub</DropdownMenuLabel>
                    <DropdownMenuItem className="rounded-2xl gap-3 py-4" onClick={() => router.push('/chatrooms')}>
                        <div className="h-10 w-10 rounded-xl bg-green-500/10 flex items-center justify-center text-green-600"><MessageSquare className="h-5 w-5"/></div>
                        <div><p className="font-black text-sm">Chatrooms</p><p className="text-[10px] opacity-60">Join discussions</p></div>
                    </DropdownMenuItem>
                    <DropdownMenuItem className="rounded-2xl gap-3 py-4" onClick={() => router.push('/chatrooms?action=create')}>
                        <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary"><PlusCircle className="h-5 w-5"/></div>
                        <div><p className="font-black text-sm">Start Topic</p><p className="text-[10px] opacity-60">Establish a group</p></div>
                    </DropdownMenuItem>
                </DropdownMenuContent>
            </DropdownMenu>
        </div>

        {user && <StoriesBar currentUserId={user.uid} followingIds={followingIds} />}

        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <TabsList className="grid w-full grid-cols-3 h-14 p-1 bg-muted/50 rounded-[1.8rem] border-none shadow-inner mb-8">
                <TabsTrigger value="global" className="rounded-2xl font-black uppercase text-[10px] tracking-widest gap-2"><Globe className="h-3 w-3" /> Global</TabsTrigger>
                <TabsTrigger value="community" className="rounded-2xl font-black uppercase text-[10px] tracking-widest gap-2"><Users className="h-3 w-3" /> Circle</TabsTrigger>
                <TabsTrigger value="events" className="rounded-2xl font-black uppercase text-[10px] tracking-widest gap-2"><Calendar className="h-3 w-3" /> Events</TabsTrigger>
            </TabsList>

            <TabsContent value="global" className="space-y-8 m-0">
                {isLoading ? (
                    <SkeletonLoader count={3} variant="card" className="p-0" />
                ) : (
                    <>
                        {posts.map(post => <SocialPostCard key={post.id} post={post} />)}
                        {hasMore && (
                            <Button 
                                variant="ghost" 
                                className="w-full h-14 rounded-full font-black uppercase italic tracking-widest" 
                                onClick={() => fetchPosts(false)}
                                disabled={isFetchingMore}
                            >
                                {isFetchingMore ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
                                Load More Archives
                            </Button>
                        )}
                    </>
                )}
            </TabsContent>

            <TabsContent value="community" className="space-y-8 m-0">
                <div className="py-12 text-center bg-muted/20 rounded-[3rem] border-2 border-dashed">
                    <UserPlus className="h-16 w-16 mx-auto opacity-10 mb-4" />
                    <h3 className="text-xl font-black italic uppercase tracking-tighter opacity-40">Circle Feed</h3>
                    <p className="text-sm text-muted-foreground font-medium max-w-xs mx-auto px-6 italic">Transmissions from people you follow will appear here.</p>
                </div>
                <div className="space-y-4 pt-8 border-t">
                    <h2 className="text-sm font-black italic uppercase tracking-tighter ml-2">Suggested Connections</h2>
                    <div className="flex overflow-x-auto gap-4 pb-4">
                        {suggestedUsers.map(s => <UserCard key={s.id} user={s} initialIsFollowing={false} />)}
                    </div>
                </div>
            </TabsContent>

            <TabsContent value="events" className="space-y-6 m-0">
                <div className="grid gap-6">
                    {events.map(event => <EventCard key={event.id} event={event} />)}
                </div>
                <Card className="rounded-[2.5rem] bg-primary text-white p-8 border-none relative overflow-hidden">
                    <div className="absolute top-0 right-0 p-8 opacity-10 rotate-12"><Calendar className="h-32 w-32" /></div>
                    <CardHeader className="p-0 mb-4">
                        <CardTitle className="text-2xl font-black italic uppercase tracking-tighter leading-none mb-2">Host an Event</CardTitle>
                        <CardDescription className="text-white/80 font-medium leading-relaxed italic">"List your workshop, festival, or business meetup. Reach the entire ecosystem node."</CardDescription>
                    </CardHeader>
                    <CardContent className="p-0">
                        <Button variant="secondary" className="rounded-full px-8 font-black uppercase italic h-12">Submit Proposal</Button>
                    </CardContent>
                </Card>
            </TabsContent>
        </Tabs>
      </div>
    );
}