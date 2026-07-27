'use client';

import React, { useMemo, useState, useEffect, useRef } from 'react';
import dynamic from 'next/dynamic';
import { useRouter, useSearchParams } from 'next/navigation';
import { 
    Users, 
    Handshake, 
    Loader2, 
    MessageSquare,
    Globe,
    Zap,
    SearchX,
    LayoutGrid
} from "lucide-react";
import { useFirebase, useCollection, useMemoFirebase } from "@/firebase";
import { collection, query, limit, where, doc, updateDoc, arrayUnion, runTransaction } from "firebase/firestore";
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
import { useSocializeStore } from '@/lib/stores/socializeStore';
import { syncSocialPosts } from '@/lib/firebase/socialSync';
import { useSocializeSearch, type SearchCategory } from '@/hooks/useSocializeSearch';
import { Card, CardContent } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useToast } from '@/hooks/use-toast';
import { audioManager } from '@/lib/audio-manager';

const StoriesBar = dynamic(() => import('@/components/stories-bar').then(mod => mod.StoriesBar), {
  ssr: false,
  loading: () => <div className="h-24 w-full bg-muted/10 animate-pulse rounded-2xl mb-8" />
});

const SocialPostCard = dynamic(() => import('@/components/social-post-card').then(mod => mod.SocialPostCard), {
  loading: () => <div className="h-64 w-full bg-muted/5 animate-pulse rounded-[2.5rem]" />
});

export function SocialFeed() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const { toast } = useToast();
    const { user, firestore } = useFirebase() || {};
    
    const [activeTab, setActiveTab] = useState('global');
    const [isSyncing, setIsSyncing] = useState(false);
    const [joiningGroupId, setJoiningGroupId] = useState<string | null>(null);
    const [groupsLoading, setGroupsLoading] = useState<boolean>(true);
    
    const listRef = useRef<List>(null);
    const touchStartX = useRef<number | null>(null);
    
    const searchQuery = searchParams.get('s_query') || '';
    const searchCat = (searchParams.get('s_cat') as SearchCategory) || 'All';

    const { results: posts, isSearching } = useSocializeSearch(searchQuery, searchCat);
    const { isHydrated } = useSocializeStore();

    const handleTouchStart = (e: React.TouchEvent) => {
        touchStartX.current = e.targetTouches[0].clientX;
    };

    const handleTouchEnd = (e: React.TouchEvent) => {
        if (touchStartX.current === null) return;
        const touchEndX = e.changedTouches[0].clientX;
        const diff = touchStartX.current - touchEndX;

        if (Math.abs(diff) > 60) {
            if (diff > 0 && activeTab === 'global') setActiveTab('community-hub');
            else if (diff < 0 && activeTab === 'community-hub') setActiveTab('global');
        }
        touchStartX.current = null;
    };

    useEffect(() => {
        if (!firestore || !isHydrated || !user) return;
        const performSync = async () => {
            setIsSyncing(true);
            try { await syncSocialPosts(firestore); } catch (e: any) {} finally { setIsSyncing(false); }
        };
        performSync();
    }, [firestore, isHydrated, user]);

    const followingRef = useMemoFirebase(() => (user && firestore) ? collection(firestore, 'users', user.uid, 'following') : null, [firestore, user]);
    const { data: followingList } = useCollection(followingRef);

    const groupsQuery = useMemoFirebase(() => (firestore && user) ? query(collection(firestore, 'chats'), where('isGroup', '==', true), where('type', '==', 'public'), limit(5)) : null, [firestore, user]);
    const { data: publicGroups, isLoading: groupsColLoading } = useCollection<any>(groupsQuery);

    useEffect(() => { setGroupsLoading(groupsColLoading); }, [groupsColLoading]);

    const handleJoinGroup = async (group: any) => {
        if (!user || !firestore) return router.push('/login');
        setJoiningGroupId(group.id);
        try {
            await runTransaction(firestore, async (tx) => {
                const ref = doc(firestore, 'chats', group.id);
                tx.update(ref, {
                    participants: arrayUnion(user.uid),
                    [`participantDetails.${user.uid}`]: { displayName: user.displayName, profilePictureUrl: user.photoURL }
                });
            });
            router.push(`/messages/${group.id}`);
        } catch (e) { toast({ variant: 'destructive', title: "Handshake Failed" }); }
        finally { setJoiningGroupId(null); }
    };

    const Row = ({ index, style }: any) => {
        const post = posts[index];
        if (!post) return null;
        return <div style={style} className="px-1"><SocialPostCard post={post} /></div>;
    };

    return (
      <div className="container max-w-xl mx-auto py-8 px-4 pb-32 h-full flex flex-col bg-background" onTouchStart={handleTouchStart} onTouchEnd={handleTouchEnd}>
        <header className="flex justify-between items-start mb-8 shrink-0">
            <div className="flex flex-col gap-1">
                <h1 className="text-4xl font-headline font-bold text-primary flex items-center gap-3 italic uppercase tracking-tighter">Socialize</h1>
            </div>
            <DropdownMenu>
                <DropdownMenuTrigger asChild><Button variant="outline" className="rounded-full gap-2 border-primary/20 h-11 px-5">Connect</Button></DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-72 rounded-[2rem] p-3 shadow-2xl z-[300] border-none bg-card">
                    <DropdownMenuItem className="rounded-2xl gap-3 py-4" onClick={() => router.push('/talkrooms')}>Live Talk</DropdownMenuItem>
                    <DropdownMenuItem className="rounded-2xl gap-3 py-4" onClick={() => router.push('/chatrooms')}>Discussions</DropdownMenuItem>
                </DropdownMenuContent>
            </DropdownMenu>
        </header>

        {user && <StoriesBar currentUserId={user.uid} followingIds={[]} />}

        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full flex-1 flex flex-col overflow-hidden">
            <TabsList className="grid w-full grid-cols-2 h-14 p-1 bg-muted/50 rounded-[1.8rem] border-none shadow-inner mb-8 shrink-0">
                <TabsTrigger value="global" className="rounded-2xl font-black uppercase text-[10px] tracking-widest gap-2">Discovery</TabsTrigger>
                <TabsTrigger value="community-hub" className="rounded-2xl font-black uppercase text-[10px] tracking-widest gap-2">Community</TabsTrigger>
            </TabsList>

            <TabsContent value="global" className="flex-1 m-0">
                {posts.length > 0 ? (
                    <AutoSizer>{({ height, width }) => (<List height={height || 800} width={width} itemCount={posts.length} itemSize={580} className="scrollbar-hide">{Row}</List>)}</AutoSizer>
                ) : <div className="py-40 text-center opacity-40">No signals found</div>}
            </TabsContent>

            <TabsContent value="community-hub" className="flex-1 m-0 overflow-y-auto scrollbar-hide space-y-12 pb-20">
                <section className="space-y-6">
                    <h2 className="text-sm font-black italic uppercase tracking-widest text-primary px-2">Global Discovery</h2>
                    <div className="space-y-3">
                        {publicGroups?.map(group => (
                            <Card key={group.id} className="rounded-3xl border-none shadow-md overflow-hidden bg-card">
                                <CardContent className="p-5 flex items-center justify-between gap-4">
                                    <div className="flex items-center gap-4 flex-1 min-w-0">
                                        <Avatar className="h-14 w-14 border-2 border-primary/10 shadow-sm shrink-0"><AvatarImage src={group.groupAvatar} /><AvatarFallback>{group.groupName?.[0]}</AvatarFallback></Avatar>
                                        <h3 className="font-black italic uppercase tracking-tighter text-sm truncate">{group.groupName}</h3>
                                    </div>
                                    <Button onClick={() => handleJoinGroup(group)} disabled={joiningGroupId === group.id} className="rounded-xl h-10 px-6 font-black uppercase text-[10px]">Join</Button>
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                </section>
            </TabsContent>
        </Tabs>
      </div>
    );
}