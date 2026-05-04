'use client';

import { useMemo, useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ProductCard } from '@/components/product-card';
import { SocialPostCard } from '@/components/social-post-card';
import { ReelCard } from '@/components/reel-card';
import { products } from '@/lib/data';
import { socialPosts } from '@/lib/social-data';
import { allReels } from '@/lib/reels-data';
import { useUser, useCollection, useMemoFirebase, useFirebase } from '@/firebase';
import { collection, doc, serverTimestamp } from 'firebase/firestore';
import { deleteDocumentNonBlocking, setDocumentNonBlocking } from '@/firebase/non-blocking-updates';
import { Flame, Users, Compass, Sparkles, UserPlus, ArrowRight, Check } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import Link from 'next/link';
import { useToast } from '@/hooks/use-toast';
import { useRouter } from 'next/navigation';

export default function FeedsPage() {
  const { user, firestore } = useUser();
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
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="for-you">
                <Flame className="mr-2 h-4 w-4" /> For You
              </TabsTrigger>
              <TabsTrigger value="following" disabled={!user}>
                <Users className="mr-2 h-4 w-4" /> Following
              </TabsTrigger>
              <TabsTrigger value="discover">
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
                    <p className="text-muted-foreground text-center">Loading your circle...</p>
                ) : followingIds.length > 0 ? (
                    forYouFeed.filter(item => followingIds.includes(item.userId || item.seller?.id)).map((item: any) => (
                        <FeedItem key={`follow-${item.type}-${item.id}`} item={item} />
                    ))
                ) : (
                    <div className="text-center py-20 text-muted-foreground">
                        <Users className="mx-auto h-12 w-12 opacity-20" />
                        <h3 className="mt-4 text-lg font-semibold">Your Circle is Quiet</h3>
                        <p className="mt-2 text-sm">Follow creators to see their content here.</p>
                    </div>
                )}
              </div>
            </TabsContent>

            <TabsContent value="discover">
              <div className="space-y-8 mt-6">
                <Card className="bg-primary/5 border-primary/20">
                  <CardHeader>
                    <CardTitle className="text-sm font-semibold flex items-center gap-2">
                      <Compass className="h-4 w-4 text-primary" />
                      Suggested for You
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                       {suggestedUsers.map(suggested => (
                         <div key={suggested.id} className="flex items-center justify-between p-2 rounded-lg bg-background border">
                            <Link href={`/profile/${suggested.id}`} className="flex items-center gap-2 flex-1 min-w-0">
                              <Avatar className="h-8 w-8">
                                <AvatarImage src={suggested.avatarUrl} />
                                <AvatarFallback>{suggested.name.charAt(0)}</AvatarFallback>
                              </Avatar>
                              <span className="text-xs font-bold truncate">{suggested.name}</span>
                            </Link>
                            <Button size="sm" variant="ghost" className="h-7 text-[10px] px-2 text-primary" onClick={() => handleFollowToggle(suggested.id)}>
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
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <UserPlus className="h-5 w-5 text-primary" />
                Who to Follow
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {suggestedUsers.map(suggested => (
                <div key={suggested.id} className="flex items-center justify-between group">
                  <Link href={`/profile/${suggested.id}`} className="flex items-center gap-3 flex-1 min-w-0">
                    <Avatar className="h-10 w-10 border-2 border-transparent group-hover:border-primary transition-colors">
                      <AvatarImage src={suggested.avatarUrl} />
                      <AvatarFallback>{suggested.name.charAt(0)}</AvatarFallback>
                    </Avatar>
                    <div className="min-w-0">
                      <p className="text-sm font-bold truncate">{suggested.name}</p>
                      <p className="text-[10px] text-muted-foreground truncate">{suggested.location}</p>
                    </div>
                  </Link>
                  <Button size="sm" variant="outline" className="h-8 text-xs border-primary/50 text-primary hover:bg-primary/5" onClick={() => handleFollowToggle(suggested.id)}>
                    Follow
                  </Button>
                </div>
              ))}
              <Button variant="link" className="w-full text-xs text-muted-foreground h-auto p-0 mt-2" asChild>
                <Link href="/socialize">View more creators <ArrowRight className="ml-1 h-3 w-3" /></Link>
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
        <div className="border rounded-xl overflow-hidden bg-black aspect-[9/16] max-h-[600px] mx-auto">
            <ReelCard reel={item} />
        </div>
    );
    return null;
}
