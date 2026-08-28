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
    Sparkles,
    Flame,
    Clock,
    Mic,
    ChevronDown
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
import { formatDistanceToNow } from 'date-fns';

const StoriesBar = dynamic(() => import('@/components/stories-bar').then(mod => mod.StoriesBar), {
  ssr: false,
  loading: () => <div className="h-24 w-full bg-muted/10 animate-pulse rounded-2xl mb-8" />
});

const SocialPostCard = dynamic(() => import('@/components/social-post-card').then(mod => mod.SocialPostCard), {
  loading: () => <div className="h-64 w-full bg-muted/5 animate-pulse rounded-[2.5rem]" />
});

/**
 * @fileOverview High-Fidelity Socialize Hub.
 * REFINED: Returns Connect to a tactical trigger below the headlines as requested.
 * TABS: Focuses on Discover and Community.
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
    
    // TAB PROTOCOL: Discover | Community
    const tabParam = searchParams.get('tab');
    const initialTab = tabParam === 'community' ? 'community' : 'discover';
    
    const [activeTab, setActiveTab] = useState(initialTab);
    const [isSyncing, setIsSyncing] = useState(false);
    const [joiningGroupId, setJoiningGroupId] = useState<string | null>(null);
    
    const listRef = useRef<List>(null);
    
    const searchQuery = searchParams.get('s_query') || '';
    const searchCat = (searchParams.get('s_cat') as SearchCategory) || 'All';

    const { results: posts, isSearching } = useSocializeSearch(searchQuery, searchCat);
    const { isHydrated } = useSocializeStore();

    const handleTabChange = (val: string) => {
        const params = new URLSearchParams(searchParams.toString());
        params.set('tab', val);
        router.push(`?${params.toString()}`, { scroll: false });
        setActiveTab(val);
        audioManager.vibrate(10);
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

    const discoveryUsersQuery = useMemoFirebase(() => (firestore) ? query(collection(firestore, 'users'), limit(20)) : null, [firestore]);
    const { data: discoveryUsers, isLoading: isUsersLoading } = useCollection<any>(discoveryUsersQuery);

    // PUBLIC GROUPS QUERY
    const publicGroupsQuery = useMemoFirebase(() => (firestore) ? query(
        collection(firestore, 'chats'), 
        where('isGroup', '==', true), 
        where('type', '==', 'public'), 
        limit(10)
    ) : null, [firestore]);
    const { data: publicGroups, isLoading: isGroupsLoading } = useCollection<any>(publicGroupsQuery);

    const handleJoinGroup = async (group: any) => {
        if (!user || !firestore) return router.push('/login');
        if (group.participants?.includes(user.uid)) {
            router.push(`/messages/${group.id}`);
            return;
        }
        setJoiningGroupId(group.id);
        audioManager.vibrate(30);
        try {
            await runTransaction(firestore, async (tx) => {
                const groupRef = doc(firestore, 'chats', group.id);
                tx.update(groupRef, {
                    participants: arrayUnion(user.uid),
                    [`participantDetails.${user.uid}`]: { displayName: user.displayName, profilePictureUrl: user.photoURL }
                });
            });
            toast({ title: "Joined Node! 🌿" });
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
      <div className="container max-w-xl mx-auto py-8 px-4 pb-32 h-full flex flex-col bg-background">
        <header className="flex justify-between items-start mb-6 shrink-0">
            <div className="space-y-1">
                <h1 className="text-4xl font-headline font-bold text-primary flex items-center gap-3 italic uppercase tracking-tighter">Socialize</h1>
                <p className="text-[10px] text-muted-foreground font-black uppercase tracking-widest opacity-60">Global Community Node</p>
                
                {/* TACTICAL CONNECT TRIGGER: Positioned below headlines as requested */}
                <div className="pt-2">
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button variant="outline" size="sm" className="rounded-full gap-2 border-primary/20 h-9 px-4 shadow-sm active:scale-95 transition-all bg-primary/5 text-primary">
                                <MessageSquare className="h-3.5 w-3.5" />
                                <span className="text-[10px] font-black uppercase tracking-tighter">Connect Hub</span>
                                <ChevronDown className="h-3 w-3 opacity-40" />
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="start" className="w-72 rounded-[2rem] p-3 shadow-2xl z-[300] border-none bg-card">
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
                </div>
            </div>
            <div className="bg-primary/5 px-4 py-2 rounded-full border border-primary/10 flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-primary" />
                <span className="text-[9px] font-black uppercase tracking-widest text-primary">Protocol v2.5</span>
            </div>
        </header>

        {user && <StoriesBar currentUserId={user.uid} followingIds={[]} />}

        <Tabs value={activeTab} onValueChange={handleTabChange} className="w-full flex-1 flex flex-col overflow-hidden">
            <TabsList className="grid w-full grid-cols-2 h-14 p-1 bg-muted/50 rounded-[1.8rem] border-none shadow-inner mb-8 shrink-0">
                <TabsTrigger value="discover" className="rounded-2xl font-black uppercase text-[10px] tracking-widest gap-2">Discover</TabsTrigger>
                <TabsTrigger value="community" className="rounded-2xl font-black uppercase text-[10px] tracking-widest gap-2">Community</TabsTrigger>
            </TabsList>

            <TabsContent value="discover" className="flex-1 m-0">
                {posts.length > 0 ? (
                    <AutoSizer>{({ height, width }) => (<List height={height || 800} width={width} itemCount={posts.length} itemSize={580} className="scrollbar-hide">{Row}</List>)}</AutoSizer>
                ) : (
                    <div className="py-40 text-center opacity-40 bg-muted/10 rounded-[3rem] border-2 border-dashed">
                        <SearchX className="h-16 w-16 mx-auto mb-4" />
                        <p className="text-sm font-black uppercase tracking-widest italic">Coordinate Silent</p>
                    </div>
                )}
            </TabsContent>

            <TabsContent value="community" className="flex-1 m-0 overflow-y-auto scrollbar-hide space-y-10 pb-20">
                <section className="space-y-6">
                    <div className="px-2">
                        <h2 className="text-sm font-black italic uppercase tracking-widest text-primary flex items-center gap-2">
                            <Globe className="h-4 w-4" /> Public Groups
                        </h2>
                        <p className="text-[8px] font-bold uppercase text-muted-foreground opacity-60">Permanent High-Capacity Hubs</p>
                    </div>
                    <div className="grid gap-3">
                        {isGroupsLoading ? <SkeletonLoader count={3} variant="card" /> : publicGroups?.map(group => (
                            <Card key={group.id} className="rounded-[2rem] border-none shadow-md hover:shadow-xl transition-all overflow-hidden bg-card">
                                <CardContent className="p-5 flex items-center justify-between gap-4">
                                    <div className="flex items-center gap-4 min-w-0 flex-1">
                                        <Avatar className="h-14 w-14 border-2 border-primary/10"><AvatarImage src={group.groupAvatar} /><AvatarFallback className="font-black italic">G</AvatarFallback></Avatar>
                                        <div className="min-w-0">
                                            <h3 className="font-black italic uppercase tracking-tighter text-sm truncate">{group.groupName}</h3>
                                            <p className="text-[9px] font-bold opacity-60 uppercase mt-1">{group.participants?.length || 0} Members • {group.groupType || 'Social'}</p>
                                        </div>
                                    </div>
                                    <Button 
                                        onClick={() => handleJoinGroup(group)} 
                                        disabled={joiningGroupId === group.id}
                                        className={cn(
                                            "rounded-xl h-10 px-5 font-black uppercase text-[10px] tracking-widest",
                                            group.participants?.includes(user?.uid) ? "bg-muted text-muted-foreground" : "bg-primary text-white shadow-lg"
                                        )}
                                    >
                                        {joiningGroupId === group.id ? <Loader2 className="h-3 w-3 animate-spin"/> : group.participants?.includes(user?.uid) ? 'Enter' : 'Join'}
                                    </Button>
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                </section>

                <section className="space-y-6">
                    <div className="px-2">
                        <h2 className="text-sm font-black italic uppercase tracking-widest text-primary flex items-center gap-2">
                            <Sparkles className="h-4 w-4" /> Discover New Members
                        </h2>
                    </div>
                    <div className="flex overflow-x-auto gap-4 pb-4 scrollbar-hide">
                        {isUsersLoading ? [1,2,3].map(i => <div key={i} className="min-w-[160px] h-48 rounded-[2rem] bg-muted animate-pulse" />) : discoveryUsers?.filter(u => u.id !== user?.uid).map(discUser => (
                            <UserCard key={discUser.id} user={{ id: discUser.id, displayName: discUser.displayName || 'Member', avatarUrl: discUser.profilePictureUrl || '', location: discUser.city || 'Ecosystem' }} initialIsFollowing={followingList?.some(f => f.id === discUser.id) || false} />
                        ))}
                    </div>
                </section>
            </TabsContent>
        </Tabs>
      </div>
    );
}
