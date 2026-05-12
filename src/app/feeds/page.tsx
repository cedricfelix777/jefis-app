'use client';

import { useMemo, useState, useEffect } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ProductCard } from '@/components/product-card';
import { SocialPostCard } from '@/components/social-post-card';
import { ReelCard } from '@/components/reel-card';
import { products } from '@/lib/data';
import { socialPosts } from '@/lib/social-data';
import { allReels } from '@/lib/reels-data';
import { useFirebase, useCollection, useMemoFirebase } from '@/firebase';
import { collection, doc, serverTimestamp } from 'firebase/firestore';
import { deleteDocumentNonBlocking, setDocumentNonBlocking } from '@/firebase/non-blocking-updates';
import { Flame, Users, Compass, Sparkles, UserPlus, ArrowRight, Check, Loader2 } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import Link from 'next/link';
import { useToast } from '@/hooks/use-toast';
import { useRouter } from 'next/navigation';
import { Skeleton } from '@/components/ui/skeleton';

export default function FeedsPage() {
  const { user, firestore } = useFirebase();
  const { toast } = useToast();
  const router = useRouter();

  const followingCollectionRef = useMemoFirebase(() => {
    if (!user || !firestore) return null;
    return collection(firestore, 'users', user.uid, 'following');
  }, [firestore, user]);

  const { data: following, isLoading: isFollowingLoading } = useCollection(followingCollectionRef);

  const followingIds = useMemo(() => {
    if (!following) return [];
    return following.map(f => f.id);
  }, [following]);

  const forYouFeed = useMemo(() => {
    const combined = [
      ...products.map(p => ({ ...p, type: 'product', date: new Date(p.postedAt) })),
      ...socialPosts.map(p => ({ ...p, type: 'social', date: new Date(p.createdAt) })),
      ...allReels.map(r => ({ ...r, type: 'reel', date: new Date(r.createdAt) }))
    ];
    return combined.sort((a, b) => b.date.getTime() - a.date.getTime());
  }, []);

  const handleFollowToggle = async (sellerId: string) => {
    if (!user || !firestore) return router.push('/login');
    
    const followDocRef = doc(firestore, 'users', user.uid, 'following', sellerId);
    const isAlreadyFollowing = followingIds.includes(sellerId);

    if (isAlreadyFollowing) {
        deleteDocumentNonBlocking(followDocRef);
        toast({ title: "Unfollowed" });
    } else {
        setDocumentNonBlocking(followDocRef, { timestamp: serverTimestamp() }, {});
        toast({ title: "Following! 🌿" });
    }
  };

  const suggestedUsers = useMemo(() => {
    const allUsers = products.map(p => p.seller);
    const uniqueUsers = Array.from(new Map(allUsers.map(u => [u.id, u])).values());
    return uniqueUsers
      .filter(u => !followingIds.includes(u.id) && u.id !== user?.uid)
      .slice(0, 4);
  }, [followingIds, user?.uid]);

  return (
    <div className="container max-w-4xl mx-auto py-12 px-4 pb-24">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-headline font-bold text-primary flex items-center justify-center gap-3">
          <Sparkles className="h-8 w-8" />
          Personalized Feeds
        </h1>
        <p className="text-lg text-muted-foreground mt-2">
          Your unique mix of products, reels, and stories.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          <Tabs defaultValue="for-you" className="w-full">
            <TabsList className="grid w-full grid-cols-3 h-12 p-1 bg-muted/50 rounded-xl">
              <TabsTrigger value="for-you" className="rounded-lg">
                <Flame className="mr-2 h-4 w-4" /> For You
              </TabsTrigger>
              <TabsTrigger value="following" disabled={!user} className="rounded-lg">
                <Users className="mr-2 h-4 w-4" /> Following
              </TabsTrigger>
              <TabsTrigger value="discover" className="rounded-lg">
                <Compass className="mr-2 h-4 w-4" /> Discover
              </TabsTrigger>
            </TabsList>
            
            <TabsContent value="for-you">
              <div className="space-y-8 mt-6">
                {forYouFeed.map((item: any) => (
                  <FeedItem key={`foryou-${item.type}-${item.id}`} item={item} />
                ))}
              </div>
            </TabsContent>

            <TabsContent value="following">
              <div className="space-y-8 mt-6">
                {isFollowingLoading ? (
                    <div className="space-y-6 py-10">
                        <Skeleton className="h-48 w-full rounded-2xl" />
                        <Skeleton className="h-48 w-full rounded-2xl" />
                    </div>
                ) : followingIds.length > 0 ? (
                    forYouFeed.filter(item => followingIds.includes(item.userId || item.seller?.id)).map((item: any) => (
                        <FeedItem key={`follow-${item.type}-${item.id}`} item={item} />
                    ))
                ) : (
                    <div className="text-center py-32 bg-muted/10 rounded-[3rem] border-2 border-dashed">
                        <Users className="mx-auto h-12 w-12 opacity-10 mb-4" />
                        <h3 className="text-xl font-black italic uppercase tracking-tighter opacity-40">Circle Silent</h3>
                        <p className="mt-2 text-sm text-muted-foreground max-w-xs mx-auto">Follow creators to see their content here.</p>
                    </div>
                )}
              </div>
            </TabsContent>

            <TabsContent value="discover">
              <div className="space-y-8 mt-6">
                <Card className="bg-primary/5 border-primary/20 rounded-[2rem]">
                  <CardHeader>
                    <CardTitle className="text-sm font-black italic uppercase tracking-tighter flex items-center gap-2">
                      <Compass className="h-4 w-4 text-primary" />
                      Suggested Creators
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                       {suggestedUsers.map(suggested => (
                         <div key={suggested.id} className="flex items-center justify-between p-3 rounded-2xl bg-background border shadow-sm transition-all hover:shadow-md">
                            <Link href={`/profile/${suggested.id}`} className="flex items-center gap-2 flex-1 min-w-0">
                              <Avatar className="h-9 w-9 border shadow-inner">
                                <AvatarImage src={suggested.avatarUrl} />
                                <AvatarFallback>{suggested.name.charAt(0)}</AvatarFallback>
                              </Avatar>
                              <div className="min-w-0">
                                <p className="text-xs font-bold truncate">{suggested.name}</p>
                                <p className="text-[9px] font-black uppercase text-muted-foreground opacity-60 truncate">{suggested.location}</p>
                              </div>
                            </Link>
                            <Button size="sm" variant="ghost" className="h-8 text-[10px] px-3 font-black uppercase tracking-widest text-primary hover:bg-primary/5 rounded-xl" onClick={() => handleFollowToggle(suggested.id)}>
                              Follow
                            </Button>
                         </div>
                       ))}
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>
          </Tabs>
        </div>

        <div className="hidden lg:block space-y-6">
          <Card className="rounded-[2rem] shadow-lg border-none bg-card">
            <CardHeader>
              <CardTitle className="text-lg font-black italic uppercase tracking-tighter flex items-center gap-2">
                <UserPlus className="h-5 w-5 text-primary" />
                Who to Follow
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {suggestedUsers.map(suggested => (
                <div key={suggested.id} className="flex items-center justify-between group">
                  <Link href={`/profile/${suggested.id}`} className="flex items-center gap-3 flex-1 min-w-0">
                    <Avatar className="h-10 w-10 border-2 border-transparent group-hover:border-primary transition-all">
                      <AvatarImage src={suggested.avatarUrl} />
                      <AvatarFallback>{suggested.name.charAt(0)}</AvatarFallback>
                    </Avatar>
                    <div className="min-w-0">
                      <p className="text-sm font-bold truncate group-hover:text-primary transition-colors">{suggested.name}</p>
                      <p className="text-[10px] font-black uppercase text-muted-foreground truncate opacity-60">{suggested.location}</p>
                    </div>
                  </Link>
                  <Button size="sm" variant="outline" className="h-8 text-[9px] font-black uppercase tracking-widest border-primary/20 text-primary hover:bg-primary/5 rounded-xl" onClick={() => handleFollowToggle(suggested.id)}>
                    Follow
                  </Button>
                </div>
              ))}
              <Button variant="link" className="w-full text-xs font-black uppercase tracking-widest text-muted-foreground h-auto p-0 mt-4 opacity-40 hover:opacity-100" asChild>
                <Link href="/socialize">View more <ArrowRight className="ml-1.5 h-3 w-3" /></Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

function FeedItem({ item }: { item: any }) {
    if (item.type === 'product') return <ProductCard product={item} />;
    if (item.type === 'social') return <SocialPostCard post={item} />;
    if (item.type === 'reel') return (
        <div className="border rounded-[2rem] overflow-hidden bg-black aspect-[9/16] max-h-[650px] mx-auto shadow-2xl">
            <ReelCard reel={item} />
        </div>
    );
    return null;
}
