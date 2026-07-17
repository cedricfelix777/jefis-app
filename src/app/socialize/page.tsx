'use client';

import React, { useMemo, useState } from 'react';
import useSWRInfinite from 'swr/infinite';
import dynamic from 'next/dynamic';
import { useRouter } from 'next/navigation';
import { 
    Users, 
    Handshake, 
    Loader2, 
    Sparkles, 
    MessageSquare,
    Globe,
    UserPlus,
    Radio
} from "lucide-react";
import { useFirebase, useCollection, useMemoFirebase } from "@/firebase";
import { collection, query, orderBy, limit, getDocs, startAfter } from "firebase/firestore";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { 
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
    DropdownMenuLabel,
} from "@/components/ui/dropdown-menu";
import { UserCard } from "@/components/UserCard";
import { SkeletonLoader } from "@/components/SkeletonLoader";
import { FixedSizeList as List } from 'react-window';
import AutoSizer from 'react-virtualized-auto-sizer';

// Dynamic Deferral Node: split heavy social components
const StoriesBar = dynamic(() => import('@/components/stories-bar').then(mod => mod.StoriesBar), {
  ssr: false,
  loading: () => <div className="h-24 w-full bg-muted/10 animate-pulse rounded-2xl mb-8" />
});

const SocialPostCard = dynamic(() => import('@/components/social-post-card').then(mod => mod.SocialPostCard), {
  loading: () => <div className="h-64 w-full bg-muted/5 animate-pulse rounded-[2.5rem]" />
});

const POSTS_PER_PAGE = 20;

/**
 * @fileOverview High-Fidelity Virtualized Socialize Hub.
 * Optimized with useSWRInfinite and react-window to eliminate interaction lag.
 */
export default function SocializePage() {
    const router = useRouter();
    const { user, firestore } = useFirebase() || {};
    const [activeTab, setActiveTab] = useState('global');

    const { data, size, setSize, isLoading, isValidating } = useSWRInfinite(
        (index, previousPageData) => {
            if (!firestore) return null;
            if (previousPageData && !previousPageData.length) return null;
            return [`social-posts-${activeTab}`, index];
        },
        async ([_, index]) => {
            const postsRef = collection(firestore!, 'socialPosts');
            let q = query(postsRef, orderBy('createdAt', 'desc'), limit(POSTS_PER_PAGE));
            
            if (index > 0) {
                const prevQ = query(postsRef, orderBy('createdAt', 'desc'), limit(index * POSTS_PER_PAGE));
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
            dedupingInterval: 60000
        }
    );

    const posts = useMemo(() => data ? data.flat() : [], [data]);
    const hasMore = data && data[data.length - 1]?.length === POSTS_PER_PAGE;

    const followingCollectionRef = useMemoFirebase(() => {
        if (!user || !firestore) return null;
        return collection(firestore, 'users', user.uid, 'following');
    }, [firestore, user]);
    const { data: followingList } = useCollection(followingCollectionRef);
    const followingIds = useMemo(() => followingList?.map(f => f.id) || [], [followingList]);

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

    const Row = ({ index, style }: { index: number, style: React.CSSProperties }) => {
        const post = posts[index];
        return (
            <div style={style} className="px-1 py-4">
                <SocialPostCard post={post} />
            </div>
        );
    };

    return (
      <div className="container max-w-xl mx-auto py-8 px-4 pb-32 h-full flex flex-col">
        <header className="flex justify-between items-start mb-8 shrink-0">
            <div className="flex flex-col gap-1">
                <h1 className="text-4xl font-headline font-bold text-primary flex items-center gap-3 italic uppercase tracking-tighter text-primary">
                    Socialize
                    <Handshake className="h-8 w-8 text-primary/40" />
                </h1>
                <p className="text-[10px] text-muted-foreground font-black uppercase tracking-widest">Community Hub</p>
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
                    <DropdownMenuItem className="rounded-2xl gap-3 py-4" onClick={() => router.push('/talkrooms')}>
                        <div className="h-10 w-10 rounded-xl bg-orange-500/10 flex items-center justify-center text-orange-600 shadow-inner"><Radio className="h-5 w-5"/></div>
                        <div><p className="font-black text-sm">Live Talk</p><p className="text-[10px] opacity-60">Join audio rooms</p></div>
                    </DropdownMenuItem>
                    <DropdownMenuItem className="rounded-2xl gap-3 py-4" onClick={() => router.push('/chatrooms')}>
                        <div className="h-10 w-10 rounded-xl bg-green-500/10 flex items-center justify-center text-green-600 shadow-inner"><MessageSquare className="h-5 w-5"/></div>
                        <div><p className="font-black text-sm">Chatrooms</p><p className="text-[10px] opacity-60">Join discussions</p></div>
                    </DropdownMenuItem>
                </DropdownMenuContent>
            </DropdownMenu>
        </header>

        {user && <StoriesBar currentUserId={user.uid} followingIds={followingIds} />}

        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full flex-1 flex flex-col overflow-hidden">
            <TabsList className="grid w-full grid-cols-2 h-14 p-1 bg-muted/50 rounded-[1.8rem] border-none shadow-inner mb-8 shrink-0">
                <TabsTrigger value="global" className="rounded-2xl font-black uppercase text-[10px] tracking-widest gap-2"><Globe className="h-3.5 w-3.5" /> Global Feed</TabsTrigger>
                <TabsTrigger value="community" className="rounded-2xl font-black uppercase text-[10px] tracking-widest gap-2"><Users className="h-3.5 w-3.5" /> My Circle</TabsTrigger>
            </TabsList>

            <TabsContent value="global" className="flex-1 m-0 min-h-[500px]">
                {isLoading && !posts.length ? (
                    <SkeletonLoader count={3} variant="card" className="p-0" />
                ) : (
                    <div className="h-full w-full">
                        <AutoSizer>
                            {({ height, width }) => (
                                <List
                                    height={height || 800}
                                    width={width}
                                    itemCount={posts.length}
                                    itemSize={540} 
                                    className="scrollbar-hide"
                                >
                                    {Row}
                                </List>
                            )}
                        </AutoSizer>
                    </div>
                )}
            </TabsContent>

            <TabsContent value="community" className="space-y-8 m-0 overflow-y-auto scrollbar-hide">
                <div className="py-16 text-center bg-muted/20 rounded-[3rem] border-2 border-dashed border-primary/10">
                    <UserPlus className="h-16 w-16 auto opacity-10 mb-4" />
                    <h3 className="text-xl font-black italic uppercase tracking-tighter opacity-40">Circle Feed</h3>
                    <p className="text-sm text-muted-foreground font-medium max-w-xs mx-auto px-6 italic">Transmissions from people you follow will appear here.</p>
                </div>
                <div className="space-y-6 pt-10 border-t border-dashed">
                    <h2 className="text-sm font-black italic uppercase tracking-widest ml-2 text-primary flex items-center gap-2">
                        <Sparkles className="h-4 w-4" /> Suggested Nodes
                    </h2>
                    <div className="flex overflow-x-auto gap-4 pb-6 scrollbar-hide px-1">
                        {suggestedUsers.map(s => <UserCard key={s.id} user={s} initialIsFollowing={false} />)}
                    </div>
                </div>
            </TabsContent>
        </Tabs>
      </div>
    );
}