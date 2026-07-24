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
    Radio,
    Zap,
    SearchX,
    UserPlus,
    Check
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

export default function SocializePage() {
    return (
        <Suspense fallback={<div className="h-screen flex items-center justify-center"><Loader2 className="animate-spin text-primary" /></div>}>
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
    const postIdParam = searchParams.get('postId');
    const initialTab = (tabParam === 'discovery' || tabParam === 'community') ? 'community-hub' : 'global';
    const [activeTab, setActiveTab] = useState(initialTab);
    
    const [isSyncing, setIsSyncing] = useState(false);
    const [joiningGroupId, setJoiningGroupId] = useState<string | null>(null);
    
    const listRef = useRef<List>(null);
    const searchQuery = searchParams.get('s_query') || '';
    const searchCat = (searchParams.get('s_cat') as SearchCategory) || 'All';

    const { results: posts, isSearching } = useSocializeSearch(searchQuery, searchCat);
    const { isHydrated } = useSocializeStore();

    useEffect(() => {
        if (!isHydrated || !posts.length || !postIdParam) return;
        
        // DEEP LINKING: Scroll to target post node
        const index = posts.findIndex(p => p.id === postIdParam);
        if (index !== -1 && listRef.current) {
            listRef.current.scrollToItem(index, 'start');
        }
    }, [isHydrated, posts, postIdParam]);

    const groupsQuery = useMemoFirebase(() => {
        if (!firestore) return null;
        return query(
            collection(firestore, 'chats'), 
            where('isPublic', '==', true), 
            limit(10)
        );
    }, [firestore]);
    const { data: publicGroups, isLoading: groupsLoading } = useCollection<any>(groupsQuery);

    useEffect(() => {
        if (tabParam === 'community' || tabParam === 'discovery') {
            setActiveTab('community-hub');
        } else if (tabParam === 'global') {
            setActiveTab('global');
        }
    }, [tabParam]);

    useEffect(() => {
        if (!firestore || !isHydrated) return;
        const performSync = async () => {
            setIsSyncing(true);
            try { await syncSocialPosts(firestore); } 
            catch (e) { console.warn("Sync deferred", e); } 
            finally { setIsSyncing(false); }
        };
        performSync();
    }, [firestore, isHydrated]);

    const followingCollectionRef = useMemoFirebase(() => {
        if (!user || !firestore) return null;
        return collection(firestore, 'users', user.uid, 'following');
    }, [firestore, user]);
    const { data: followingList } = useCollection(followingCollectionRef);
    const followingIds = useMemo(() => followingList?.map(f => f.id) || [], [followingList]);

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

                const freshData = freshSnap.data();
                const currentMembers = freshData.participants?.length || 0;
                const maxMembers = freshData.maxMembers || 10000;

                if (currentMembers >= maxMembers) {
                    throw new Error("CAPACITY_REACHED");
                }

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
        } catch (e: any) { 
            if (e.message === "CAPACITY_REACHED") {
                toast({ variant: 'destructive', title: "Signal Rejected", description: "Node capacity reached." });
            } else {
                toast({ variant: 'destructive', title: "Handshake Failed" }); 
            }
        } finally { 
            setJoiningGroupId(null); 
        }
    };

    const Row = ({ index, style }: { index: number, style: React.CSSProperties }) => {
        const post = posts[index];
        if (!post) return null;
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
                    Socialize <Handshake className="h-8 w-8 text-primary/40" />
                </h1>
                <div className="flex items-center gap-2 mt-1">
                    <p className="text-[10px] text-muted-foreground font-black uppercase tracking-widest">Community Hub</p>
                    {(isSyncing || isSearching) && (
                        <div className="flex items-center gap-1.5 animate-in fade-in">
                            <Loader2 className="h-2.5 w-2.5 animate-spin text-primary" />
                            <span className="text-[8px] font-black uppercase text-primary">{isSearching ? 'Indexing...' : 'Syncing...'}</span>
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
            <TabsList className="grid w-full grid-cols-2 h-14 p-1 bg-muted/50 rounded-[1.8rem] border-none shadow-inner mb-8 shrink-0 overflow-hidden">
                <TabsTrigger value="global" className="rounded-2xl font-black uppercase text-[10px] tracking-widest gap-2"><Globe className="h-3.5 w-3.5" /> Global</TabsTrigger>
                <TabsTrigger value="community-hub" className="rounded-2xl font-black uppercase text-[10px] tracking-widest gap-2"><Users className="h-3.5 w-3.5" /> Community</TabsTrigger>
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
                                    ref={listRef}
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
                        <h3 className="text-xl font-black italic uppercase tracking-tighter">No Active Signals</h3>
                    </div>
                )}
            </TabsContent>

            <TabsContent value="community-hub" className="flex-1 m-0 flex flex-col overflow-hidden">
                <Tabs defaultValue={tabParam === 'community' ? 'circle' : 'discovery'} className="w-full h-full flex flex-col">
                    <TabsList className="grid w-full grid-cols-2 h-11 p-1 bg-primary/5 rounded-2xl border-none shadow-inner mb-6 shrink-0">
                        <TabsTrigger value="discovery" className="rounded-xl font-black uppercase text-[9px] tracking-widest gap-2"><Zap className="h-3 w-3" /> Discover</TabsTrigger>
                        <TabsTrigger value="circle" className="rounded-xl font-black uppercase text-[9px] tracking-widest gap-2"><Users className="h-3 w-3" /> Circle</TabsTrigger>
                    </TabsList>

                    <TabsContent value="discovery" className="flex-1 overflow-y-auto scrollbar-hide space-y-10 pb-20">
                        <div className="space-y-6">
                            <div className="flex items-center justify-between px-2">
                                <h2 className="text-sm font-black italic uppercase tracking-widest text-primary flex items-center gap-2"><Globe className="h-4 w-4" /> Public Groups</h2>
                            </div>
                            <div className="space-y-3">
                                {groupsLoading ? <div className="py-10 flex justify-center"><Loader2 className="animate-spin h-6 w-6 opacity-20" /></div> : publicGroups?.map(group => (
                                    <Card key={group.id} className="rounded-3xl border-none shadow-md hover:shadow-xl transition-all group overflow-hidden bg-card">
                                        <CardContent className="p-5 flex items-center justify-between gap-4">
                                            <div className="flex items-center gap-4 flex-1 min-w-0">
                                                <Avatar className="h-14 w-14 border-2 border-primary/10 shadow-sm shrink-0"><AvatarImage src={group.groupAvatar} /><AvatarFallback className="font-black italic text-lg">{group.groupName?.[0]}</AvatarFallback></Avatar>
                                                <div className="min-w-0">
                                                    <h3 className="font-black italic uppercase tracking-tighter text-sm truncate leading-none group-hover:text-primary transition-colors">{group.groupName}</h3>
                                                    <p className="text-[9px] font-bold text-muted-foreground uppercase mt-1.5 flex items-center gap-1.5 opacity-60"><Users className="h-2.5 w-2.5" /> {group.participants?.length || 0} Members</p>
                                                </div>
                                            </div>
                                            <Button onClick={() => handleJoinGroup(group)} disabled={joiningGroupId === group.id} className={cn("rounded-xl h-10 px-6 font-black uppercase text-[10px] tracking-widest", group.participants?.includes(user?.uid) ? "bg-muted text-muted-foreground" : "bg-primary text-white")}>
                                                {joiningGroupId === group.id ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : group.participants?.includes(user?.uid) ? 'Enter' : 'Join Node'}
                                            </Button>
                                        </CardContent>
                                    </Card>
                                ))}
                            </div>
                        </div>
                    </TabsContent>

                    <TabsContent value="circle" className="flex-1 overflow-y-auto scrollbar-hide space-y-10 pb-20">
                        {followingList && followingList.length > 0 ? (
                            <div className="space-y-6">
                                <h2 className="text-sm font-black italic uppercase tracking-widest text-primary px-2">My Circle</h2>
                                <div className="flex overflow-x-auto gap-4 pb-4 scrollbar-hide px-1">
                                    {followingList.map(f => <UserCard key={f.id} user={{ id: f.id, displayName: f.name || 'Member', avatarUrl: f.avatarUrl || '', location: 'Following' }} initialIsFollowing={true} />)}
                                </div>
                            </div>
                        ) : (
                            <div className="py-24 text-center bg-muted/20 rounded-[3rem] border-2 border-dashed border-primary/10 mx-2">
                                <h3 className="text-xl font-black italic uppercase tracking-tighter opacity-40">Circle Signal Silent</h3>
                                <p className="text-xs font-medium italic text-muted-foreground mt-2 px-6">Follow members to build your community loop. 🌿</p>
                            </div>
                        )}
                    </TabsContent>
                </Tabs>
            </TabsContent>
        </Tabs>
      </div>
    );
}
