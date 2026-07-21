'use client';

import React, { useMemo, useState, useEffect } from 'react';
import dynamic from 'next/dynamic';
import { useRouter, useSearchParams } from 'next/navigation';
import { 
    Users, 
    Handshake, 
    Loader2, 
    Sparkles, 
    MessageSquare,
    Globe,
    Radio,
    Zap,
    SearchX
} from "lucide-react";
import { useFirebase, useCollection, useMemoFirebase } from "@/firebase";
import { collection, query, limit } from "firebase/firestore";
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

// Dynamic Deferral Node: split heavy social components
const StoriesBar = dynamic(() => import('@/components/stories-bar').then(mod => mod.StoriesBar), {
  ssr: false,
  loading: () => <div className="h-24 w-full bg-muted/10 animate-pulse rounded-2xl mb-8" />
});

const SocialPostCard = dynamic(() => import('@/components/social-post-card').then(mod => mod.SocialPostCard), {
  loading: () => <div className="h-64 w-full bg-muted/5 animate-pulse rounded-[2.5rem]" />
});

/**
 * @fileOverview High-Fidelity Localized Socialize Hub.
 * Optimized with Persistent Local Cache + Client-Side Weighted Search.
 * Strictly maintains 0ms latency for the GLOBAL DIGITAL COMMUNITY via Hydration Guards.
 */
export default function SocializePage() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const { user, firestore } = useFirebase() || {};
    
    const [activeTab, setActiveTab] = useState('global');
    const [isSyncing, setIsSyncing] = useState(false);
    
    const searchQuery = searchParams.get('s_query') || '';
    const searchCat = (searchParams.get('s_cat') as SearchCategory) || 'All';
    const tabParam = searchParams.get('tab');

    // 1. Local Weighted Search Engine
    const { results: posts, isSearching } = useSocializeSearch(searchQuery, searchCat);
    const { isHydrated } = useSocializeStore();

    // 2. Sync Tab with URL coordinate
    useEffect(() => {
        if (tabParam === 'community' || tabParam === 'global') {
            setActiveTab(tabParam);
        }
    }, [tabParam]);

    // 3. Incremental Sync Trigger
    useEffect(() => {
        if (!firestore || !isHydrated) return;

        const performSync = async () => {
            setIsSyncing(true);
            try {
                const count = await syncSocialPosts(firestore);
                if (count > 0) {
                    console.log(`Jefis Signal: Cached ${count} new vibrations.`);
                }
            } catch (e) {
                console.warn("Ecosystem Sync Postponed:", e);
            } finally {
                setIsSyncing(false);
            }
        };

        performSync();
    }, [firestore, isHydrated]);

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
            .slice(0, 10)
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
                <h1 className="text-4xl font-headline font-bold text-primary flex items-center gap-3 italic uppercase tracking-tighter">
                    Socialize
                    <Handshake className="h-8 w-8 text-primary/40" />
                </h1>
                <div className="flex items-center gap-2 mt-1">
                    <p className="text-[10px] text-muted-foreground font-black uppercase tracking-widest">Community Hub</p>
                    {(isSyncing || isSearching) && (
                        <div className="flex items-center gap-1.5 animate-in fade-in">
                            <Loader2 className="h-2.5 w-2.5 animate-spin text-primary" />
                            <span className="text-[8px] font-black uppercase text-primary">
                                {isSearching ? 'Indexing...' : 'Syncing...'}
                            </span>
                        </div>
                    )}
                </div>
            </div>

            <DropdownMenu>
                <DropdownMenuTrigger asChild>
                    <Button variant="outline" className="rounded-full gap-2 border-primary/20 h-11 px-5 hover:bg-primary/5">
                        <MessageSquare className="h-4 w-4 text-primary" />
                        <span className="text-xs font-black uppercase tracking-tighter">Connect</span>
                    </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-72 rounded-[2rem] p-3 shadow-2xl z-[300]">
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
                {!isHydrated ? (
                    <div className="space-y-8">
                        <SkeletonLoader count={3} variant="card" className="p-0" />
                    </div>
                ) : posts.length > 0 ? (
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
                ) : (
                    <div className="py-40 text-center space-y-6 opacity-40 bg-muted/10 rounded-[3rem] border-2 border-dashed mx-2">
                        <SearchX className="h-16 w-16 mx-auto text-muted-foreground" />
                        <div className="space-y-1">
                            <h3 className="text-xl font-black italic uppercase tracking-tighter">Coordinate Missing</h3>
                            <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground px-8">
                                "No transmissions match your current search parameters."
                            </p>
                        </div>
                    </div>
                )}
            </TabsContent>

            <TabsContent value="community" className="space-y-10 m-0 overflow-y-auto scrollbar-hide">
                <div className="space-y-6">
                    <div className="flex items-center justify-between px-2">
                        <h2 className="text-sm font-black italic uppercase tracking-widest text-primary flex items-center gap-2">
                            <Users className="h-4 w-4" /> Discover Members
                        </h2>
                        <span className="text-[8px] font-black uppercase opacity-40">Expand your circle</span>
                    </div>
                    <div className="flex overflow-x-auto gap-4 pb-4 scrollbar-hide px-1">
                        {suggestedUsers.map(s => <UserCard key={s.id} user={s} initialIsFollowing={false} />)}
                    </div>
                </div>

                {followingList && followingList.length > 0 && (
                    <div className="space-y-6 pt-10 border-t border-dashed">
                        <div className="flex items-center justify-between px-2">
                            <h2 className="text-sm font-black italic uppercase tracking-widest text-primary flex items-center gap-2">
                                <Zap className="h-4 w-4" /> My Circle
                            </h2>
                            <span className="text-[8px] font-black uppercase opacity-40">{followingList.length} Connected</span>
                        </div>
                        <div className="flex overflow-x-auto gap-4 pb-4 scrollbar-hide px-1">
                            {followingList.map(f => (
                                <UserCard 
                                    key={f.id} 
                                    user={{ 
                                        id: f.id, 
                                        displayName: f.name || 'Member', 
                                        avatarUrl: f.avatarUrl || '', 
                                        location: 'Following' 
                                    }} 
                                    initialIsFollowing={true} 
                                />
                            ))}
                        </div>
                    </div>
                )}

                <div className="pt-10 border-t border-dashed">
                    <div className="py-16 text-center bg-muted/20 rounded-[3rem] border-2 border-dashed border-primary/10">
                        <Radio className="h-16 w-16 mx-auto opacity-10 mb-4" />
                        <h3 className="text-xl font-black italic uppercase tracking-tighter opacity-40">Circle Signal</h3>
                        <p className="text-sm text-muted-foreground font-medium max-w-xs mx-auto px-6 italic">Transmissions from your circle will appear here as they are broadcasted. 🌿</p>
                    </div>
                </div>
            </TabsContent>
        </Tabs>
      </div>
    );
}
