'use client';

import React, { useMemo, useState, useEffect, Suspense, useRef } from 'react';
import dynamic from 'next/dynamic';
import { useRouter, useSearchParams } from 'next/navigation';
import { 
    Users, 
    Loader2, 
    MessageCircle,
    Globe,
    Zap,
    SearchX,
    ShieldCheck,
    Radio,
    ChevronDown,
    Flame,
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
import { useSocializeSearch, type SearchCategory } from '@/hooks/useSocializeSearch';
import { Card, CardContent } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useToast } from '@/hooks/use-toast';
import { audioManager } from '@/lib/audio-manager';
import { Badge } from '@/components/ui/badge';
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area';
import { SocializeSearch } from '@/components/socialize-search';

const StoriesBar = dynamic(() => import('@/components/stories-bar').then(mod => mod.StoriesBar), {
  ssr: false,
  loading: () => <div className="h-24 w-full bg-muted/10 animate-pulse rounded-2xl mb-8" />
});

const SocialPostCard = dynamic(() => import('@/components/social-post-card').then(mod => mod.SocialPostCard), {
  loading: () => <div className="h-64 w-full bg-muted/5 animate-pulse rounded-[2.5rem]" />
});

/**
 * @fileOverview High-Fidelity Socialize Hub.
 * Layout Protocol:
 * 1. Headlines
 * 2. Multi-Category Search (All, People, Tags, Media)
 * 3. Connect Hub Drawer
 * 4. Stories & Feeds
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
    
    const [activeTab, setActiveTab] = useState('discover');
    const [joiningGroupId, setJoiningGroupId] = useState<string | null>(null);
    
    const searchQuery = searchParams.get('s_query') || '';
    const searchCat = (searchParams.get('s_cat') as SearchCategory) || 'All';

    const { results: posts, isSearching } = useSocializeSearch(searchQuery, searchCat);
    const { isHydrated } = useSocializeStore();

    const handleTabChange = (val: string) => {
        audioManager.vibrate(10);
        setActiveTab(val);
    };

    // NETWORK QUERIES
    const discoveryUsersQuery = useMemoFirebase(() => (firestore) ? query(collection(firestore, 'users'), limit(20)) : null, [firestore]);
    const { data: discoveryUsers, isLoading: isUsersLoading } = useCollection<any>(discoveryUsersQuery);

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
      <div className="container max-w-xl mx-auto py-8 px-4 pb-32 h-full flex flex-col bg-background animate-in fade-in duration-500">
        <header className="flex justify-between items-start mb-6 shrink-0">
            <div className="space-y-1">
                <h1 className="text-4xl font-headline font-bold text-primary italic uppercase tracking-tighter">Socialize</h1>
                <p className="text-[10px] text-muted-foreground font-black uppercase tracking-widest opacity-60">Global Community Node</p>
            </div>
            <div className="bg-primary/5 px-4 py-2 rounded-full border border-primary/10 flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-primary" />
                <span className="text-[9px] font-black uppercase tracking-widest text-primary">Protocol v2.5</span>
            </div>
        </header>

        {/* 1. TOP-TIER CATEGORIZED SEARCH: Features All, People, Tags, Media */}
        <section className="mb-6 space-y-4">
            <SocializeSearch />
            
            {/* 2. CONNECT HUB DRAWER: Positioned below search categories */}
            <DropdownMenu>
                <DropdownMenuTrigger asChild>
                    <Button variant="outline" className="w-full rounded-2xl gap-3 border-primary/20 h-12 px-5 shadow-sm active:scale-95 transition-all bg-primary/5 text-primary">
                        <MessageCircle className="h-4 w-4" />
                        <span className="text-xs font-black uppercase tracking-tighter">Connect Hub Drawer</span>
                        <ChevronDown className="h-4 w-4 opacity-40 ml-auto" />
                    </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-[calc(100vw-2rem)] sm:w-96 rounded-[2.5rem] p-4 shadow-2xl z-[300] border-none bg-card" align="center">
                    <DropdownMenuLabel className="text-[10px] font-black uppercase opacity-40 ml-3 mb-3">Interaction Pulse</DropdownMenuLabel>
                    <div className="grid gap-2">
                        <ConnectItem 
                            icon={<Radio className="h-6 w-6"/>} 
                            label="Live Talk" 
                            desc="Real-time audio broadcasts"
                            color="bg-orange-500 text-orange-600"
                            onClick={() => router.push('/talkrooms')} 
                        />
                        <ConnectItem 
                            icon={<MessageCircle className="h-6 w-6"/>} 
                            label="Discussions" 
                            desc="72h high-speed topics"
                            color="bg-green-500 text-green-600"
                            onClick={() => router.push('/chatrooms')} 
                        />
                    </div>
                </DropdownMenuContent>
            </DropdownMenu>
        </section>

        {/* 3. STORIES & FEEDS */}
        {user && <StoriesBar currentUserId={user.uid} followingIds={[]} />}

        <Tabs value={activeTab} onValueChange={handleTabChange} className="w-full flex-1 flex flex-col overflow-hidden">
            <TabsList className="grid w-full grid-cols-2 h-14 p-1 bg-muted/50 rounded-[1.8rem] border-none shadow-inner mb-8 shrink-0">
                <TabsTrigger value="discover" className="rounded-2xl font-black uppercase text-[10px] tracking-widest gap-2">Discover Feed</TabsTrigger>
                <TabsTrigger value="community" className="rounded-2xl font-black uppercase text-[10px] tracking-widest gap-2">Community Hub</TabsTrigger>
            </TabsList>

            <TabsContent value="discover" className="flex-1 m-0">
                {posts.length > 0 ? (
                    <AutoSizer>{({ height, width }) => (<List height={height || 800} width={width} itemCount={posts.length} itemSize={580} className="scrollbar-hide px-4">{Row}</List>)}</AutoSizer>
                ) : (
                    <div className="py-40 text-center opacity-20 italic">
                        <SearchX className="h-16 w-16 mx-auto mb-4" />
                        <p className="font-black uppercase text-xs">No signals found</p>
                    </div>
                )}
            </TabsContent>

            <TabsContent value="community" className="flex-1 m-0 overflow-y-auto scrollbar-hide space-y-10 pb-20 px-4">
                <section className="space-y-6">
                    <h2 className="text-sm font-black italic uppercase tracking-widest text-primary px-2 flex items-center gap-2">
                        <Globe className="h-4 w-4" /> Public Discovery Groups
                    </h2>
                    <div className="grid gap-3">
                        {isGroupsLoading ? <SkeletonLoader count={3} variant="card" /> : publicGroups?.map(group => (
                            <Card key={group.id} className="rounded-3xl border-none shadow-md overflow-hidden bg-card group hover:shadow-xl transition-all">
                                <CardContent className="p-5 flex items-center justify-between gap-4">
                                    <div className="flex items-center gap-4 min-w-0">
                                        <Avatar className="h-14 w-14 border-2 border-primary/10 shadow-sm"><AvatarImage src={group.groupAvatar}/><AvatarFallback className="font-black italic">G</AvatarFallback></Avatar>
                                        <div className="min-w-0">
                                            <h3 className="font-black italic uppercase tracking-tighter text-sm truncate">{group.groupName}</h3>
                                            <p className="text-[9px] font-bold opacity-60 uppercase mt-1">{group.participants?.length || 0} Members</p>
                                        </div>
                                    </div>
                                    <Button onClick={() => handleJoinGroup(group)} disabled={joiningGroupId === group.id} className="rounded-xl h-10 px-6 font-black uppercase text-[10px] bg-primary text-white shadow-lg">
                                        {joiningGroupId === group.id ? <Loader2 className="h-3.5 w-3.5 animate-spin"/> : 'Enter'}
                                    </Button>
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                </section>

                <section className="space-y-6">
                    <h2 className="text-sm font-black italic uppercase tracking-widest text-primary px-2 flex items-center gap-2">
                        <Sparkles className="h-4 w-4" /> New Member Carousel
                    </h2>
                    <div className="flex overflow-x-auto gap-4 pb-4 scrollbar-hide">
                        {isUsersLoading ? [1,2,3].map(i => <div key={i} className="min-w-[160px] h-48 rounded-[2rem] bg-muted animate-pulse" />) : discoveryUsers?.filter(u => u.id !== user?.uid).map(discUser => (
                            <UserCard key={discUser.id} user={{ id: discUser.id, displayName: discUser.displayName || 'Member', avatarUrl: discUser.profilePictureUrl || '', location: discUser.city || 'Ecosystem' }} initialIsFollowing={false} />
                        ))}
                    </div>
                </section>
            </TabsContent>
        </Tabs>
      </div>
    );
}

function ConnectItem({ icon, label, desc, color, onClick }: any) {
    return (
        <button onClick={onClick} className="w-full flex items-center gap-5 p-5 rounded-[1.8rem] transition-all hover:bg-muted active:scale-[0.98] group">
            <div className={cn("h-12 w-12 rounded-2xl flex items-center justify-center shadow-inner shrink-0", color.split(' ')[0] + '/10')}>
                {React.cloneElement(icon as React.ReactElement, { className: cn("h-6 w-6", color.split(' ')[1]) })}
            </div>
            <div className="text-left">
                <p className="font-black italic uppercase tracking-tighter text-lg leading-none group-hover:text-primary transition-colors">{label}</p>
                <p className="text-[10px] font-bold uppercase opacity-40 mt-1">{desc}</p>
            </div>
            <ChevronRight className="h-5 w-5 ml-auto opacity-10 group-hover:opacity-100 group-hover:translate-x-1 transition-all" />
        </button>
    );
}
