'use client';

import { useMemo, useState, useCallback, useEffect } from 'react';
import dynamic from 'next/dynamic';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ProductCard } from '@/components/product-card';
import { SocialPostCard } from '@/components/social-post-card';
import { useFirebase, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, orderBy, limit, doc, serverTimestamp, getDocs, where, startAfter, QueryDocumentSnapshot, DocumentData } from 'firebase/firestore';
import { deleteDocumentNonBlocking, setDocumentNonBlocking } from '@/firebase/non-blocking-updates';
import { Flame, Users, Compass, Sparkles, UserPlus, ArrowRight, Loader2, Zap } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import Link from 'next/link';
import { useToast } from '@/hooks/use-toast';
import { useRouter } from 'next/navigation';
import { SkeletonLoader } from '@/components/SkeletonLoader';

// Dynamic Import for heavy reel nodes to eliminate initial Hydraulic Lag
const ReelCard = dynamic(() => import('@/components/reel-card').then(mod => mod.ReelCard), {
    ssr: false,
    loading: () => <div className="aspect-[9/16] w-full rounded-[3rem] bg-muted animate-pulse" />
});

/**
 * @fileOverview Personalized Ecosystem Feeds.
 * Optimized with pagination nodes and sub-second archival retrieval.
 */
export default function FeedsPage() {
  const { user, firestore } = useFirebase();
  const { toast } = useToast();
  const router = useRouter();

  const [feedItems, setFeedItems] = useState<any[]>([]);
  const [lastVisible, setLastVisible] = useState<QueryDocumentSnapshot<DocumentData> | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isFetchingMore, setIsFetchingMore] = useState(false);
  const [hasMore, setHasMore] = useState(true);

  // 1. Fetch Following List
  const followingCollectionRef = useMemoFirebase(() => {
    if (!user || !firestore) return null;
    return collection(firestore, 'users', user.uid, 'following');
  }, [firestore, user]);

  const { data: following } = useCollection(followingCollectionRef);

  const followingIds = useMemo(() => {
    if (!following) return [];
    return following.map(f => f.id);
  }, [following]);

  const fetchUnifiedFeed = useCallback(async (isInitial = false) => {
    if (!firestore) return;

    try {
        if (isInitial) setIsLoading(true);
        else setIsFetchingMore(true);

        const postsRef = collection(firestore, 'socialPosts');
        let q = query(postsRef, orderBy('createdAt', 'desc'), limit(15));

        if (!isInitial && lastVisible) {
            q = query(q, startAfter(lastVisible));
        }

        const snapshot = await getDocs(q);
        
        if (snapshot.empty) {
            if (isInitial) setFeedItems([]);
            setHasMore(false);
        } else {
            const newItems = snapshot.docs.map(doc => ({ 
                id: doc.id, 
                ...doc.data(), 
                type: 'social' 
            }));

            if (isInitial) setFeedItems(newItems);
            else setFeedItems(prev => [...prev, ...newItems]);

            setLastVisible(snapshot.docs[snapshot.docs.length - 1]);
            setHasMore(snapshot.docs.length === 15);
        }
    } catch (e) {
        console.error("Feed Node Error:", e);
        toast({ variant: 'destructive', title: "Archive Failure" });
    } finally {
        setIsLoading(false);
        setIsFetchingMore(false);
    }
  }, [firestore, lastVisible, toast]);

  useEffect(() => {
    fetchUnifiedFeed(true);
  }, [fetchUnifiedFeed]);

  const handleFollowToggle = async (targetUserId: string, name: string) => {
    if (!user || !firestore) return router.push('/login');
    
    const followDocRef = doc(firestore, 'users', user.uid, 'following', targetUserId);
    const isAlreadyFollowing = followingIds.includes(targetUserId);

    if (isAlreadyFollowing) {
        deleteDocumentNonBlocking(followDocRef);
        toast({ title: "Unfollowed" });
    } else {
        setDocumentNonBlocking(followDocRef, { timestamp: serverTimestamp(), name }, {});
        toast({ title: "Following! 🌿" });
    }
  };

  return (
    <div className="container max-w-4xl mx-auto py-12 px-4 pb-24 space-y-12">
      <div className="text-center space-y-2">
        <h1 className="text-4xl font-black italic uppercase tracking-tighter text-primary flex items-center justify-center gap-3">
          <Sparkles className="h-8 w-8" />
          Ecosystem Activity
        </h1>
        <p className="text-sm text-muted-foreground font-bold uppercase tracking-widest opacity-60">Personalized Content Streams</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        <div className="lg:col-span-2">
          <Tabs defaultValue="for-you" className="w-full">
            <TabsList className="grid w-full grid-cols-3 h-14 p-1 bg-muted/50 rounded-2xl border-none shadow-inner mb-8">
              <TabsTrigger value="for-you" className="rounded-xl font-black uppercase text-[10px] tracking-widest gap-2">
                <Flame className="h-3.5 w-3.5" /> For You
              </TabsTrigger>
              <TabsTrigger value="following" disabled={!user} className="rounded-xl font-black uppercase text-[10px] tracking-widest gap-2">
                <Users className="h-3.5 w-3.5" /> Circle
              </TabsTrigger>
              <TabsTrigger value="discover" className="rounded-xl font-black uppercase text-[10px] tracking-widest gap-2">
                <Compass className="h-3.5 w-3.5" /> Trends
              </TabsTrigger>
            </TabsList>
            
            <TabsContent value="for-you" className="space-y-10 m-0">
              {isLoading && feedItems.length === 0 ? (
                <SkeletonLoader count={3} variant="card" className="p-0" />
              ) : (
                <>
                    {feedItems.map((item) => (
                        <FeedItem key={`foryou-${item.id}`} item={item} />
                    ))}
                    {hasMore && (
                        <Button 
                            variant="outline" 
                            className="w-full h-14 rounded-full font-black uppercase italic tracking-widest border-primary/20 text-primary gap-2"
                            onClick={() => fetchUnifiedFeed(false)}
                            disabled={isFetchingMore}
                        >
                            {isFetchingMore ? <Loader2 className="animate-spin h-4 w-4" /> : <Zap className="h-4 w-4" />}
                            Sync More Activity
                        </Button>
                    )}
                </>
              )}
            </TabsContent>

            <TabsContent value="following" className="space-y-10 m-0">
                {feedItems.filter(i => followingIds.includes(i.userId)).length > 0 ? (
                    feedItems.filter(i => followingIds.includes(i.userId)).map(item => (
                        <FeedItem key={`follow-${item.id}`} item={item} />
                    ))
                ) : (
                    <div className="text-center py-32 bg-muted/10 rounded-[3rem] border-2 border-dashed">
                        <Users className="mx-auto h-16 w-16 opacity-10 mb-4" />
                        <h3 className="text-xl font-black italic uppercase tracking-tighter opacity-40">Circle Silent</h3>
                        <p className="mt-2 text-sm text-muted-foreground max-w-xs mx-auto font-medium">Follow members to see their private broadcasts here.</p>
                    </div>
                )}
            </TabsContent>
          </Tabs>
        </div>

        <aside className="hidden lg:block space-y-8">
          <Card className="rounded-[2.5rem] shadow-xl border-none bg-card overflow-hidden">
            <CardHeader className="bg-primary/5 p-8 border-b">
              <CardTitle className="text-sm font-black italic uppercase tracking-widest flex items-center gap-2">
                <UserPlus className="h-4 w-4 text-primary" />
                Find Your Tribe
              </CardTitle>
            </CardHeader>
            <CardContent className="p-8 space-y-6">
              <p className="text-[10px] font-bold text-muted-foreground uppercase leading-relaxed italic">"Expanding your circle increases the precision of your personalized feed."</p>
              <div className="pt-4 border-t border-dashed space-y-3">
                 <div className="h-10 rounded-xl bg-muted/40 animate-pulse" />
                 <div className="h-10 rounded-xl bg-muted/40 animate-pulse" />
              </div>
            </CardContent>
          </Card>
        </aside>
      </div>
    </div>
  );
}

function FeedItem({ item }: { item: any }) {
    if (item.type === 'product') return <ProductCard product={item} />;
    if (item.type === 'social') return <SocialPostCard post={item} />;
    if (item.type === 'reel') return (
        <div className="border rounded-[3rem] overflow-hidden bg-black aspect-[9/16] max-h-[600px] mx-auto shadow-2xl">
            <ReelCard reel={item} />
        </div>
    );
    return null;
}
