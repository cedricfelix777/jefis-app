
'use client';

import { SocialPostCard } from "@/components/social-post-card";
import { ReelsRow } from "@/components/reels-row";
import React, { useMemo, useState, useEffect, useCallback } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { countries } from "@/lib/location-data";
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
    Compass,
    HelpCircle
} from "lucide-react";
import { useFirebase, useCollection, useMemoFirebase } from "@/firebase";
import { collection, query, orderBy, limit, doc, serverTimestamp, deleteDoc, setDoc, getDocs, startAfter, DocumentData, QueryDocumentSnapshot, where } from "firebase/firestore";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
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

const POSTS_PER_PAGE = 10;

export default function SocializePage() {
    const searchParams = useSearchParams();
    const router = useRouter();
    const { toast } = useToast();
    const { user, firestore } = useFirebase();
    const [showInfoStrip, setShowInfoStrip] = useLocalStorage("jefis_social_tabs_seen", true);

    const countryCode = searchParams.get('country') || 'global';
    const regionQuery = searchParams.get('region') || '';
    const searchQuery = searchParams.get('query')?.toLowerCase() || '';

    // Pagination State
    const [posts, setPosts] = useState<any[]>([]);
    const [lastVisible, setLastVisible] = useState<QueryDocumentSnapshot<DocumentData> | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isFetchingMore, setIsFetchingMore] = useState(false);
    const [hasMore, setHasMore] = useState(true);
    const [activeTab, setActiveTab] = useState('global');

    const userCity = user?.city || "your city";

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

    // Following tracking
    const followingCollectionRef = useMemoFirebase(() => {
        if (!user || !firestore) return null;
        return collection(firestore, 'users', user.uid, 'following');
    }, [firestore, user]);
    const { data: followingList } = useCollection(followingCollectionRef);

    const followersCollectionRef = useMemoFirebase(() => {
        if (!user || !firestore) return null;
        return collection(firestore, 'users', user.uid, 'followers');
    }, [firestore, user]);
    const { data: followersList, isLoading: isFollowersLoading } = useCollection(followersCollectionRef);

    const followingIds = useMemo(() => followingList?.map(f => f.id) || [], [followingList]);

    const handleFollowToggle = async (targetUser: { id: string, name: string }) => {
        if (!user) return router.push('/login');
        if (!firestore) return;

        const isAlreadyFollowing = followingIds.includes(targetUser.id);
        const myFollowingDoc = doc(firestore, 'users', user.uid, 'following', targetUser.id);
        const theirFollowersDoc = doc(firestore, 'users', targetUser.id, 'followers', user.uid);

        try {
            if (isAlreadyFollowing) {
                await deleteDoc(myFollowingDoc);
                await deleteDoc(theirFollowersDoc);
                toast({ title: `Unfollowed ${targetUser.name}` });
            } else {
                const timestamp = serverTimestamp();
                await setDoc(myFollowingDoc, { followedAt: timestamp, name: targetUser.name });
                await setDoc(theirFollowersDoc, { 
                    followedAt: timestamp, 
                    name: user.displayName, 
                    avatarUrl: user.photoURL 
                });
                toast({ title: `You're now following ${targetUser.name}! 🌿` });
            }
        } catch (e) {
            toast({ variant: 'destructive', title: "Connection failed", description: "Please try again later." });
        }
    };

    const suggestedUsers = useMemo(() => {
        const sellers = products.map(p => p.seller);
        const uniqueSellers = Array.from(new Map(sellers.map(s => [s.id, s])).values());
        return uniqueSellers
            .filter(s => s.id !== user?.uid && !followingIds.includes(s.id))
            .slice(0, 8);
    }, [user?.uid, followingIds]);

    const filteredPosts = useMemo(() => {
        let base = posts;
        if (activeTab === 'community' && user) {
            base = posts.filter(p => followingIds.includes(p.userId) || p.location?.city === user.city);
        }
        
        return base.filter(post => {
            if (!searchQuery) return true;
            return post.content?.toLowerCase().includes(searchQuery) || 
                   post.userName?.toLowerCase().includes(searchQuery);
        });
    }, [posts, searchQuery, activeTab, followingIds, user]);

    const currentCountryName = countries.find(c => c.code === countryCode)?.name || 'Global';

    return (
      <div className="container max-w-xl mx-auto py-8 px-4 pb-32">
        <div className="flex justify-between items-start mb-8">
            <div className="flex flex-col gap-1">
                <h1 className="text-4xl font-headline font-bold text-primary flex items-center gap-3">
                    Socialize
                    <Handshake className="h-8 w-8 text-primary/40" />
                </h1>
                <div className="flex items-center gap-1.5 text-xs text-muted-foreground font-bold uppercase tracking-widest">
                    <MapPin className="h-3 w-3" />
                    {currentCountryName}{regionQuery ? ` / ${regionQuery.replace(/-/g, ' ')}` : ''}
                </div>
            </div>

            <DropdownMenu>
                <DropdownMenuTrigger asChild>
                    <Button variant="outline" className="rounded-full gap-2 border-primary/20 h-11 px-5 hover:bg-primary/5 shadow-sm transition-all active:scale-95">
                        <MessageSquare className="h-4 w-4 text-primary" />
                        <span className="text-xs font-black uppercase tracking-tighter">Community</span>
                    </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-72 rounded-[2rem] p-3 shadow-2xl border-none bg-background/95 backdrop-blur-md">
                    <DropdownMenuLabel className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground ml-2 mb-2">Social Hub</DropdownMenuLabel>
                    
                    <DropdownMenuItem className="rounded-2xl gap-3 py-4 cursor-pointer group hover:bg-green-50/50" onClick={() => router.push('/chatrooms')}>
                        <div className="h-10 w-10 rounded-xl bg-green-500/10 flex items-center justify-center text-green-600 group-hover:scale-110 transition-transform">
                            <MessageSquare className="h-5 w-5"/>
                        </div>
                        <div className="flex flex-col">
                            <span className="font-black italic uppercase tracking-tighter text-sm text-green-700">Global Chatrooms</span>
                            <span className="text-[10px] font-medium opacity-60">Join 72-hour discussions</span>
                        </div>
                    </DropdownMenuItem>

                    <DropdownMenuItem className="rounded-2xl gap-3 py-4 cursor-pointer group hover:bg-primary/5" onClick={() => router.push('/chatrooms?action=create')}>
                        <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary group-hover:scale-110 transition-transform">
                            <PlusCircle className="h-5 w-5"/>
                        </div>
                        <div className="flex flex-col">
                            <span className="font-black italic uppercase tracking-tighter text-sm text-primary">Start Discussion</span>
                            <span className="text-[10px] font-medium opacity-60">Create a new topic hub</span>
                        </div>
                    </DropdownMenuItem>

                    <DropdownMenuSeparator className="my-2 bg-muted" />
                    
                    <DropdownMenuItem className="rounded-2xl gap-3 py-3 cursor-pointer group" onClick={() => router.push('/saved')}>
                        <div className="h-8 w-8 rounded-lg bg-muted flex items-center justify-center opacity-40 group-hover:opacity-100 transition-opacity">
                            <Users className="h-4 w-4" />
                        </div>
                        <span className="text-xs font-bold uppercase tracking-widest opacity-60 group-hover:opacity-100">My Friend List</span>
                    </DropdownMenuItem>
                </DropdownMenuContent>
            </DropdownMenu>
        </div>

        {user && (
            <StoriesBar currentUserId={user.uid} followingIds={followingIds} />
        )}

        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <TabsList className="grid w-full grid-cols-2 h-14 p-1 bg-muted/50 rounded-[1.8rem] border-none shadow-inner mb-6">
                <TabsTrigger value="global" className="rounded-2xl font-black uppercase text-[10px] tracking-widest gap-2">
                    <Globe className="h-3.5 w-3.5" /> Global
                </TabsTrigger>
                <TabsTrigger value="community" className="rounded-2xl font-black uppercase text-[10px] tracking-widest gap-2">
                    <Users className="h-3.5 w-3.5" /> Community
                </TabsTrigger>
            </TabsList>

            {showInfoStrip && (
                <div className="mb-8 animate-in slide-in-from-top-2">
                    <Card className="rounded-[1.5rem] border-2 border-dashed border-primary/20 bg-primary/5 p-4 relative overflow-hidden">
                        <div className="flex items-start gap-4">
                            <div className="h-10 w-10 rounded-xl bg-primary text-white flex items-center justify-center shrink-0 shadow-lg">
                                <Info className="h-5 w-5" />
                            </div>
                            <div className="space-y-1.5 flex-1 pr-8">
                                <p className="text-xs font-black italic uppercase tracking-tighter text-primary">Channel Intelligence</p>
                                <div className="space-y-1">
                                    <p className="text-[11px] font-medium leading-relaxed">🌍 <span className="font-bold">Global:</span> Posts from all Jefis members across East Africa.</p>
                                    <p className="text-[11px] font-medium leading-relaxed">🏘️ <span className="font-bold">Community:</span> People you follow + posts from <span className="text-primary font-bold">{userCity}</span>.</p>
                                </div>
                            </div>
                            <button onClick={() => setShowInfoStrip(false)} className="absolute top-2 right-2 p-1 opacity-40 hover:opacity-100 transition-opacity">
                                <X className="h-4 w-4" />
                            </button>
                        </div>
                    </Card>
                </div>
            )}

            <div className="space-y-12">
                <div className="space-y-6">
                    {isLoading ? (
                        <div className="py-20 flex justify-center"><Loader2 className="animate-spin text-primary h-12 w-12 opacity-20" /></div>
                    ) : filteredPosts.length > 0 ? (
                        <>
                            {filteredPosts.slice(0, 1).map(post => <SocialPostCard key={post.id} post={post} />)}
                            
                            <div className="py-2">
                                <ReelsRow type="social" />
                            </div>

                            {filteredPosts.slice(1).map(post => <SocialPostCard key={post.id} post={post} />)}
                            
                            {hasMore && (
                                <div className="flex justify-center py-8">
                                    <Button 
                                        variant="ghost" 
                                        className="rounded-full gap-2 font-black uppercase italic tracking-widest text-primary hover:bg-primary/5"
                                        onClick={() => fetchPosts(false)}
                                        disabled={isFetchingMore}
                                    >
                                        {isFetchingMore ? <Loader2 className="animate-spin h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                                        Load More Content
                                    </Button>
                                </div>
                            )}
                        </>
                    ) : (
                        <div className="py-24 text-center space-y-6 bg-muted/20 rounded-[3rem] border-2 border-dashed">
                            {activeTab === 'community' ? (
                                <>
                                    <UserPlus className="h-16 w-16 mx-auto opacity-10" />
                                    <div className="space-y-1">
                                        <h3 className="text-xl font-black italic uppercase tracking-tighter opacity-40">Circle Silent</h3>
                                        <p className="text-sm text-muted-foreground font-medium max-w-xs mx-auto px-6 italic">
                                            "You haven't followed anyone yet. Tap Follow on any member profile to start building your community feed."
                                        </p>
                                    </div>
                                    <Button onClick={() => setActiveTab('global')} variant="outline" className="rounded-full font-black uppercase italic text-[10px] tracking-widest border-primary/20 text-primary">Discover Members</Button>
                                </>
                            ) : (
                                <div className="italic opacity-30 font-bold uppercase text-sm tracking-widest">
                                    No community transmission detected yet. 🌿
                                </div>
                            )}
                        </div>
                    )}
                </div>

                <section className="space-y-6 pt-8 border-t">
                    <div className="flex items-center gap-2 mb-2 px-1">
                        <Sparkles className="h-5 w-5 text-primary animate-pulse" />
                        <h2 className="text-xl font-black italic uppercase tracking-tighter">Community Connections</h2>
                    </div>

                    <Tabs defaultValue="suggestions" className="w-full">
                        <TabsList className="grid w-full grid-cols-2 h-12 bg-muted/50 rounded-xl p-1 mb-6">
                            <TabsTrigger value="suggestions" className="rounded-lg font-bold">Suggestions</TabsTrigger>
                            <TabsTrigger value="updates" className="rounded-lg font-bold">Updates</TabsTrigger>
                        </TabsList>

                        <TabsContent value="suggestions">
                            <div className="flex overflow-x-auto pb-4 gap-4 scrollbar-hide -mx-1 px-1">
                                {suggestedUsers.map(suggested => (
                                    <UserCard 
                                        key={suggested.id} 
                                        user={{
                                            id: suggested.id,
                                            displayName: suggested.displayName,
                                            avatarUrl: suggested.avatarUrl,
                                            location: suggested.location
                                        }} 
                                        initialIsFollowing={followingIds.includes(suggested.id)} 
                                    />
                                ))}
                            </div>
                        </TabsContent>

                        <TabsContent value="updates">
                            {isFollowersLoading ? (
                                <div className="py-12 flex justify-center"><Loader2 className="animate-spin text-primary opacity-20" /></div>
                            ) : followersList && followersList.length > 0 ? (
                                <div className="space-y-3">
                                    {followersList.map((follower: any) => (
                                        <div key={follower.id} className="flex items-center justify-between p-4 bg-muted/20 rounded-2xl border border-dashed border-primary/10">
                                            <div className="flex items-center gap-3">
                                                <Avatar>
                                                    <AvatarImage src={follower.avatarUrl} />
                                                    <AvatarFallback>{follower.name?.[0]}</AvatarFallback>
                                                </Avatar>
                                                <div>
                                                    <p className="text-sm font-bold">{follower.name}</p>
                                                    <p className="text-[10px] text-muted-foreground uppercase font-black">
                                                        Followed you <RelativeTime date={follower.followedAt?.toDate ? follower.followedAt.toDate() : new Date()} />
                                                    </p>
                                                </div>
                                            </div>
                                            <Button 
                                                size="sm" 
                                                variant={followingIds.includes(follower.id) ? "outline" : "default"}
                                                className="rounded-full h-8 px-4 font-black uppercase text-[10px] tracking-widest"
                                                onClick={() => handleFollowToggle({ id: follower.id, name: follower.name })}
                                            >
                                                {followingIds.includes(follower.id) ? 'Following' : 'Follow Back'}
                                            </Button>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div className="py-12 text-center bg-muted/10 rounded-2xl border-2 border-dashed">
                                    <Users className="h-8 w-8 mx-auto opacity-20 mb-2" />
                                    <p className="text-xs text-muted-foreground font-bold uppercase tracking-widest">No recent follow updates</p>
                                </div>
                            )}
                        </TabsContent>
                    </Tabs>
                </section>
            </div>
        </Tabs>

        <style jsx global>{`
            .scrollbar-hide::-webkit-scrollbar {
                display: none;
            }
            .scrollbar-hide {
                -ms-overflow-style: none;
                scrollbar-width: none;
            }
        `}</style>
      </div>
    );
}
