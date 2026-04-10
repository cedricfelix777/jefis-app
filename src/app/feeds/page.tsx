'use client';

import { useMemo } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ProductCard } from '@/components/product-card';
import { SocialPostCard } from '@/components/social-post-card';
import { ReelCard } from '@/components/reel-card';
import { products } from '@/lib/data';
import { socialPosts } from '@/lib/social-data';
import { allReels } from '@/lib/reels-data';
import { useUser, useCollection, useMemoFirebase } from '@/firebase';
import { collection } from 'firebase/firestore';
import { Flame, Users, Rss, Sparkles } from 'lucide-react';

export default function FeedsPage() {
  const { user, firestore } = useUser();

  const followingCollectionRef = useMemoFirebase(() => {
    if (!user || !firestore) return null;
    return collection(firestore, 'users', user.uid, 'following');
  }, [firestore, user]);

  const { data: following, isLoading: isFollowingLoading } = useCollection(followingCollectionRef);

  const followingIds = useMemo(() => {
    if (!following) return [];
    return following.map(f => f.id);
  }, [following]);

  // Combined feed logic: Products, Social Posts, and Reels
  const forYouFeed = useMemo(() => {
    const combined = [
      ...products.map(p => ({ ...p, type: 'product', date: new Date(p.postedAt) })),
      ...socialPosts.map(p => ({ ...p, type: 'social', date: new Date(p.createdAt) })),
      ...allReels.map(r => ({ ...r, type: 'reel', date: new Date(r.createdAt) }))
    ];
    return combined.sort((a, b) => b.date.getTime() - a.date.getTime());
  }, []);

  const followingFeed = useMemo(() => {
    if (isFollowingLoading || !followingIds.length) return [];
    
    const followedProducts = products.filter(p => followingIds.includes(p.seller.id));
    const followedSocialPosts = socialPosts.filter(p => followingIds.includes(p.userId));
    const followedReels = allReels.filter(r => followingIds.includes(r.user.id));

    const combined = [
      ...followedProducts.map(p => ({ ...p, type: 'product', date: new Date(p.postedAt) })),
      ...followedSocialPosts.map(p => ({ ...p, type: 'social', date: new Date(p.createdAt) })),
      ...followedReels.map(r => ({ ...r, type: 'reel', date: new Date(r.createdAt) }))
    ];
    return combined.sort((a, b) => b.date.getTime() - a.date.getTime());
  }, [followingIds, isFollowingLoading]);

  return (
    <div className="container max-w-2xl mx-auto py-12 px-4 pb-24">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-headline font-bold text-primary flex items-center justify-center gap-3">
          <Sparkles className="h-8 w-8" />
          Personalized Feeds
        </h1>
        <p className="text-lg text-muted-foreground mt-2">
          Your unique mix of products, reels, and stories.
        </p>
      </div>

      <Tabs defaultValue="for-you" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="for-you">
            <Flame className="mr-2 h-4 w-4" /> For You
          </TabsTrigger>
          <TabsTrigger value="following" disabled={!user}>
            <Users className="mr-2 h-4 w-4" /> Following
          </TabsTrigger>
        </TabsList>
        <TabsContent value="for-you">
          <div className="space-y-8 mt-6">
            {forYouFeed.map((item: any) => (
              <FeedItem key={`${item.type}-${item.id}`} item={item} />
            ))}
          </div>
        </TabsContent>
        <TabsContent value="following">
           <div className="space-y-8 mt-6">
            {isFollowingLoading ? (
                <p className="text-muted-foreground text-center">Loading your personalized circle...</p>
            ) : followingFeed.length > 0 ? (
                followingFeed.map((item: any) => (
                    <FeedItem key={`follow-${item.type}-${item.id}`} item={item} />
                ))
            ) : (
                <div className="text-center py-20 text-muted-foreground">
                    <Rss className="mx-auto h-12 w-12" />
                    <h3 className="mt-4 text-lg font-semibold">Your Circle is Quiet</h3>
                    <p className="mt-2 text-sm">
                        Follow sellers and creators to see their business listings and reels here.
                    </p>
                </div>
            )}
           </div>
        </TabsContent>
      </Tabs>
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
