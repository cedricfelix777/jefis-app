'use client';

import React, { useMemo, useState, useEffect, Suspense, useRef } from 'react';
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
    UserPlus,
    Check,
    LayoutGrid,
    ChevronRight,
    Radio,
    ShieldCheck,
    Group,
    UserCheck,
    Sparkles
} from "lucide-react";
import { useFirebase, useCollection, useMemoFirebase } from "@/firebase";
import { collection, query, limit, where, doc, updateDoc, arrayUnion, runTransaction, orderBy } from "firebase/firestore";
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
import { Badge } from '@/components/ui/badge';
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area';
import Link from 'next/link';

const StoriesBar = dynamic(() => import('@/components/stories-bar').then(mod => mod.StoriesBar), {
  ssr: false,
  loading: () => <div className="h-24 w-full bg-muted/10 animate-pulse rounded-2xl mb-8" />
});

const SocialPostCard = dynamic(() => import('@/components/social-post-card').then(mod => mod.SocialPostCard), {
  loading: () => <div className="h-64 w-full bg-muted/5 animate-pulse rounded-[2.5rem]" />
});

/**
 * @fileOverview High-Fidelity Social Hub Page.
 * Optimized with explicit auth guards for private features while allowing Guest Discovery of groups.
 */
export default function SocializePage() {
    return (
        <Suspense fallback={<div className="h-screen flex items-center justify-center bg-background"><Loader2 className="animate-spin text-primary" /></div>}>
            <SocializeView />
        </Suspense>
    );
}

function SocializeView() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const { toast } = useToast();
    const { user, firestore } = useFirebase() || {};
    
    const tabParam = searchParams.get('tab');
    const initialTab = (tabParam === 'discovery' || tabParam === 'community') ? 'community-hub' : 'global';
    
    const [activeTab, setActiveTab] = useState(initialTab);
    const [isSyncing, setIsSyncing] = useState(false);
    const [joiningGroupId, setJoiningGroupId] = useState<string | null>(null);
    
    const listRef = useRef<List>(null);
    const touchStartX = useRef<number | null>(null);
    
    const searchQuery = searchParams.get('s_query') || '';
    const searchCat = (searchParams.get('s_cat') as SearchCategory) || 'All';

    const { results: posts, isSearching } = useSocializeSearch(searchQuery, searchCat);
    const { isHydrated } = useSocializeStore();

    const handleTouchStart = (e: React.TouchEvent) => { touchStartX.current = e.targetTouches[0].clientX; };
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

    const handleTabChange = (val: string) => {
        const params = new URLSearchParams(searchParams.toString());
        params.set('tab', val === 'global' ? 'global' : 'community');
        router.push(`?${params.toString()}`, { scroll: false });
        setActiveTab(val);
    };

    useEffect(() => {
        if (!firestore || !isHydrated || !user) return;
        const performSync = async () => {
            setIsSyncing(true);
            try { await syncSocialPosts(firestore); } catch (e: any) {} finally { setIsSyncing(false); }
        };
        performSync();
    }, [firestore, isHydrated, user]);

    // NETWORK QUERIES
    const followingRef = useMemoFirebase(() => (user && firestore) ? collection(firestore, 'users', user.uid, 'following') : null, [firestore, user]);
    const { data: followingList } = useCollection(followingRef);

    const followersRef = useMemoFirebase(() => (user && firestore) ? collection(firestore, 'users', user.uid, 'followers') : null, [firestore, user]);
    const { data: followersList } = useCollection(followersRef);

    const discoveryUsersQuery = useMemoFirebase(() => (firestore) ? query(collection(firestore, 'users'), limit(20)) : null, [firestore]);
    const { data: discoveryUsers, isLoading: isUsersLoading } = useCollection<any>(discoveryUsersQuery);

    // DECOUPLED GROUP QUERY: VISIBLE TO ALL
    const publicGroupsQuery = useMemoFirebase(() => (firestore) ? query(
        collection(firestore, 'chats'), 
        where('isGroup', '==', true), 
        where('type', '==', 'public'), 
        limit(10)
    ) : null, [firestore]);

    const { data: publicGroups, isLoading: isGroupsLoading } = useCollection<any>(publicGroupsQuery);

    const isUserFollowed = (targetId: string) => {
        return followingList?.some(f => f.id === targetId) || false;
    };

    const handleJoinGroup = async (group: any) => {
        if (!user || !firestore) return router.push('/login');
        if (group.participants?.includes(user.uid)) {
            router.push(`/messages/${group.id}`);
            return;
        }
        setJoiningGroupId(group.id);
        audioManager.vibrate(30);
        try {
            await runTransaction(firestore, async (transaction) => {
                const groupRef = doc(firestore, 'chats', group.id);
                const freshSnap = await transaction.get(groupRef);
                if (!freshSnap.exists()) throw new Error("Node missing");
                transaction.update(groupRef, {
                    participants: arrayUnion(user.uid),
                    [`participantDetails.${user.uid}`]: {
                        displayName: user.displayName,
                        profilePictureUrl: user.photoURL
                    }
                });
            });
            toast({ title: "Signal established! 🎙️" });
            router.push(`/messages/${group.id}`);
        } catch (e) { 
            toast({ variant: 'destructive', title: "Handshake Failed" }); 
        } finally { 
            setJoiningGroupId(null); 
        }
    };

    const Row = ({ index, style }: { index: number, style: React.CSSProperties }) => {
        const post = posts[index];
        if (!post) return null;
        return (
            <div style={style} className="px-1">
                <SocialPostCard post={post} />
            </div>
        );
    };

    return (
      <div 
        className="container max-w-xl mx-auto py-8 px-4 pb-32 h-full flex flex-col bg-background"
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        <header className="flex justify-between items-start mb-8 shrink-0">
            <div className="flex flex-col gap-1">
                <h1 className="text-4xl font-headline font-bold text-primary flex items-center gap-3 italic uppercase tracking-tighter">
                    Socialize <Handshake className="h-8 w-8 text-primary/40" />
                </h1>
                <div className="flex items-center gap-2 mt-1">
                    <p className="text-[10px] text-muted-foreground font-black uppercase tracking-widest opacity-60">Community Hub</p>
                    {(isSyncing || isSearching) && (
                        <div className="flex items-center gap-1.5 animate-in fade-in">
                            <Loader2 className="h-2.5 w-2.5 animate-spin text-primary" />
                            <span className="text-[8px] font-black uppercase text-primary">Pulse Sync Active</span>
                        </div>
                    )}
                </div>
            </div>

            <DropdownMenu>
                <DropdownMenuTrigger asChild>
                    <Button variant="outline" className="rounded-full gap-2 border-primary/20 h-11 px-5 hover:bg-primary/5 transition-all active:scale-95">
                        <MessageSquare className="h-4 w-4 text-primary" />
                        <span className="text-xs font-black uppercase tracking-tighter">Connect</span>
                    </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-72 rounded-[2rem] p-3 shadow-2xl z-[300] border-none bg-card">
                    <DropdownMenuLabel className="text-[10px] font-black uppercase opacity-40 ml-2 mb-2">Interaction Nodes</DropdownMenuLabel>
                    <DropdownMenuItem className="rounded-2xl gap-3 py-4 cursor-pointer" onClick={() => router.push('/talkrooms')}>
                        <div className="h-10 w-10 rounded-xl bg-orange-500/10 flex items-center justify-center text-orange-600 shadow-inner"><Radio className="h-5 w-5"/></div>
                        <div><p className="font-black italic uppercase text-sm leading-none">Live Talk</p><p className="text-[10px] opacity-60 mt-1 uppercase font-bold">Audio Broadcasts</p></div>
                    </DropdownMenuItem>
                    <DropdownMenuItem className="rounded-2xl gap-3 py-4 cursor-pointer" onClick={() => router.push('/chatrooms')}>
                        <div className="h-10 w-10 rounded-xl bg-green-500/10 flex items-center justify-center text-green-600 shadow-inner"><MessageSquare className="h-5 w-5"/></div>
                        <div><p className="font-black italic uppercase text-sm leading-none">Discussions</p><p className="text-[10px] opacity-60 mt-1 uppercase font-bold">72h Topic Nodes</p></div>
                    </DropdownMenuItem>
                </DropdownMenuContent>
            </DropdownMenu>
        </header>

        {user && <StoriesBar currentUserId={user.uid} followingIds={[]} />}

        <Tabs value={activeTab} onValueChange={handleTabChange} className="w-full flex-1 flex flex-col overflow-hidden">
            <TabsList className="grid w-full grid-cols-2 h-14 p-1 bg-muted/50 rounded-[1.8rem] border-none shadow-inner mb-8 shrink-0">
                <TabsTrigger value="global" className="rounded-2xl font-black uppercase text-[10px] tracking-widest gap-2">Discovery</TabsTrigger>
                <TabsTrigger value="community-hub" className="rounded-2xl font-black uppercase text-[10px] tracking-widest gap-2">Community</TabsTrigger>
            </TabsList>

            <TabsContent value="global" className="flex-1 m-0">
                {!isHydrated ? (
                    <SkeletonLoader count={3} variant="card" className="p-0" />
                ) : posts.length > 0 ? (
                    <div className="h-full w-full">
                        <AutoSizer>
                            {({ height, width }) => (
                                <List
                                    ref={listRef}
                                    height={height || 800}
                                    width={width}
                                    itemCount={posts.length}
                                    itemSize={580} 
                                    className="scrollbar-hide"
                                >
                                    {Row}
                                </List>
                            )}
                        </AutoSizer>
                    </div>
                ) : (
                    <div className="py-40 text-center space-y-6 opacity-40 bg-muted/10 rounded-[3rem] border-2 border-dashed">
                        <SearchX className="h-16 w-16 mx-auto text-muted-foreground" />
                        <h3 className="text-xl font-black italic uppercase tracking-tighter">Frequency Silent</h3>
                    </div>
                )}
            </TabsContent>

            <TabsContent value="community-hub" className="flex-1 m-0 flex flex-col overflow-hidden">
                <div className="flex-1 overflow-y-auto scrollbar-hide space-y-12 pb-20">
                    
                    {/* PUBLIC GROUPS NODE */}
                    <section className="space-y-6">
                        <div className="px-2">
                            <h2 className="text-sm font-black italic uppercase tracking-widest text-primary flex items-center gap-2">
                                <Globe className="h-4 w-4" /> Public Groups
                            </h2>
                            <p className="text-[8px] font-bold uppercase text-muted-foreground opacity-60 mt-0.5">Permanent Community Signal Hubs</p>
                        </div>
                        <div className="space-y-3">
                            {isGroupsLoading ? (
                                <div className="space-y-3">
                                    <div className="h-24 w-full bg-muted/20 animate-pulse rounded-3xl" />
                                    <div className="h-24 w-full bg-muted/20 animate-pulse rounded-3xl" />
                                </div>
                            ) : publicGroups?.length > 0 ? publicGroups.map(group => (
                                <Card key={group.id} className="rounded-3xl border-none shadow-md hover:shadow-xl transition-all group overflow-hidden bg-card border-2 border-transparent hover:border-primary/10">
                                    <CardContent className="p-5 flex items-center justify-between gap-4">
                                        <div className="flex items-center gap-4 flex-1 min-w-0">
                                            <Avatar className="h-14 w-14 border-2 border-primary/10 shadow-sm shrink-0"><AvatarImage src={group.groupAvatar} /><AvatarFallback className="font-black italic text-lg">{group.groupName?.[0]}</AvatarFallback></Avatar>
                                            <div className="min-w-0">
                                                <h3 className="font-black italic uppercase tracking-tighter text-sm truncate leading-none group-hover:text-primary transition-colors">{group.groupName}</h3>
                                                <p className="text-[9px] font-bold text-muted-foreground uppercase mt-1.5 flex items-center gap-1.5 opacity-60"><Users className="h-2.5 w-2.5" /> {group.participants?.length || 0} Members</p>
                                            </div>
                                        </div>
                                        <Button 
                                            onClick={() => handleJoinGroup(group)} 
                                            disabled={joiningGroupId === group.id} 
                                            className={cn(
                                                "rounded-xl h-10 px-6 font-black uppercase text-[10px] tracking-widest transition-all",
                                                group.participants?.includes(user?.uid) ? "bg-muted text-muted-foreground" : "bg-primary text-white shadow-lg"
                                            )}
                                        >
                                            {joiningGroupId === group.id ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : group.participants?.includes(user?.uid) ? 'Enter' : 'Join Node'}
                                        </Button>
                                    </CardContent>
                                </Card>
                            )) : (
                                <div className="py-20 text-center bg-muted/5 rounded-[2rem] border-2 border-dashed opacity-40">
                                    <Group className="h-8 w-8 mx-auto mb-2 opacity-20" />
                                    <p className="text-[10px] font-black uppercase tracking-widest italic">Coordinate Silent: No Public Groups Detected</p>
                                </div>
                            )}
                        </div>
                    </section>

                    {/* NEW MEMBERS DISCOVERY */}
                    <section className="space-y-6">
                        <div className="px-2">
                            <h2 className="text-sm font-black italic uppercase tracking-widest text-primary flex items-center gap-2">
                                <Sparkles className="h-4 w-4" /> Discover New Members
                            </h2>
                            <p className="text-[8px] font-bold uppercase text-muted-foreground opacity-60 mt-0.5">Explore potential connections in the community</p>
                        </div>
                        <div className="flex overflow-x-auto gap-4 pb-4 scrollbar-hide px-1">
                            {isUsersLoading ? (
                                [1, 2, 3].map(i => <div key={i} className="min-w-[160px] h-48 rounded-[2rem] bg-muted animate-pulse" />)
                            ) : discoveryUsers?.filter(u => u.id !== user?.uid).map(discUser => (
                                <UserCard 
                                    key={discUser.id} 
                                    user={{ 
                                        id: discUser.id, 
                                        displayName: discUser.displayName || 'Member', 
                                        avatarUrl: discUser.profilePictureUrl || '', 
                                        location: discUser.city || 'Ecosystem' 
                                    }} 
                                    initialIsFollowing={isUserFollowed(discUser.id)} 
                                />
                            ))}
                        </div>
                    </section>

                    {/* USER NETWORK NODES: ONLY IF LOGGED IN */}
                    {user && (
                        <>
                            {/* MY CIRCLE (FOLLOWING) */}
                            <section className="space-y-6">
                                <div className="px-2 flex items-center justify-between">
                                    <div>
                                        <h2 className="text-sm font-black italic uppercase tracking-widest text-primary flex items-center gap-2">
                                            <Users className="h-4 w-4" /> My Circle
                                        </h2>
                                        <p className="text-[8px] font-bold uppercase text-muted-foreground opacity-60 mt-0.5">People you are currently following</p>
                                    </div>
                                    <Badge variant="secondary" className="bg-primary/5 text-primary text-[8px]">{followingList?.length || 0}</Badge>
                                </div>
                                {followingList && followingList.length > 0 ? (
                                    <div className="flex overflow-x-auto gap-4 pb-4 scrollbar-hide px-1">
                                        {followingList.map(f => (
                                            <UserCard 
                                                key={f.id} 
                                                user={{ id: f.id, displayName: f.name || 'Member', avatarUrl: f.avatarUrl || '', location: 'Member' }} 
                                                initialIsFollowing={true} 
                                            />
                                        ))}
                                    </div>
                                ) : (
                                    <div className="py-24 text-center bg-muted/20 rounded-[3rem] border-2 border-dashed border-primary/10 mx-2">
                                        <h3 className="text-xl font-black italic uppercase tracking-tighter opacity-40">Circle Silent</h3>
                                        <p className="text-xs font-medium italic text-muted-foreground mt-2 px-6 leading-relaxed">Follow members from the Discovery feed to build your community loop. 🌿</p>
                                    </div>
                                )}
                            </section>

                            {/* FOLLOWERS */}
                            <section className="space-y-6">
                                <div className="px-2 flex items-center justify-between">
                                    <div>
                                        <h2 className="text-sm font-black italic uppercase tracking-widest text-primary flex items-center gap-2">
                                            <UserCheck className="h-4 w-4" /> My Followers
                                        </h2>
                                        <p className="text-[8px] font-bold uppercase text-muted-foreground opacity-60 mt-0.5">Members following your activity pulse</p>
                                    </div>
                                    <Badge variant="secondary" className="bg-primary/5 text-primary text-[8px]">{followersList?.length || 0}</Badge>
                                </div>
                                {followersList && followersList.length > 0 ? (
                                    <div className="flex overflow-x-auto gap-4 pb-4 scrollbar-hide px-1">
                                        {followersList.map(f => (
                                            <UserCard 
                                                key={f.id} 
                                                user={{ id: f.id, displayName: f.name || 'Member', avatarUrl: f.avatarUrl || '', location: 'Member' }} 
                                                initialIsFollowing={isUserFollowed(f.id)} 
                                            />
                                        ))}
                                    </div>
                                ) : (
                                    <div className="py-12 text-center bg-muted/10 rounded-[2.5rem] border-2 border-dashed border-primary/10 mx-2">
                                        <p className="text-[10px] font-black uppercase tracking-widest opacity-30 italic">No Followers yet</p>
                                    </div>
                                )}
                            </section>
                        </>
                    )}

                    <div className="flex items-center justify-center gap-2 pt-10 opacity-20">
                        <ShieldCheck className="h-4 w-4 text-primary" />
                        <span className="text-[8px] font-black uppercase tracking-[0.4em]">Secure Community Node established</span>
                    </div>
                </div>
            </TabsContent>
        </Tabs>
      </div>
    );
}
