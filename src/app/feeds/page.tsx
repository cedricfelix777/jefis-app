
'use client';

import { useMemo } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ProductCard } from '@/components/product-card';
import { SocialPostCard } from '@/components/social-post-card';
import { products } from '@/lib/data';
import { socialPosts } from '@/lib/social-data';
import { useUser, useCollection, useMemoFirebase } from '@/firebase';
import { collection } from 'firebase/firestore';
import { User, Flame, Users, Rss } from 'lucide-react';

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

  // For "For You" feed, mix products and social posts and sort by date
  const forYouFeed = useMemo(() => {
    const combined = [
      ...products.map(p => ({ ...p, type: 'product', date: new Date(p.postedAt) })),
      ...socialPosts.map(p => ({ ...p, type: 'social', date: new Date(p.createdAt) }))
    ];
    return combined.sort((a, b) => b.date.getTime() - a.date.getTime());
  }, []);

  // For "Following" feed, filter products and posts by followed user IDs
  const followingFeed = useMemo(() => {
    if (isFollowingLoading || !followingIds.length) return [];
    
    const followedProducts = products.filter(p => followingIds.includes(p.seller.id));
    const followedSocialPosts = socialPosts.filter(p => followingIds.includes(p.userId));

    const combined = [
      ...followedProducts.map(p => ({ ...p, type: 'product', date: new Date(p.postedAt) })),
      ...followedSocialPosts.map(p => ({ ...p, type: 'social', date: new Date(p.createdAt) }))
    ];
    return combined.sort((a, b) => b.date.getTime() - a.date.getTime());
  }, [followingIds, isFollowingLoading]);

  return (
    <div className="container max-w-2xl mx-auto py-12 px-4 pb-24">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-headline font-bold text-primary">Feeds</h1>
        <p className="text-lg text-muted-foreground mt-2">
          Discover what's new and what's happening in the community.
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
          <div className="space-y-6 mt-6">
            {forYouFeed.map((item) => (
              item.type === 'product' ? (
                <ProductCard key={`product-${item.id}`} product={item} />
              ) : (
                <SocialPostCard key={`social-${item.id}`} post={item} />
              )
            ))}
          </div>
        </TabsContent>
        <TabsContent value="following">
           <div className="space-y-6 mt-6">
            {isFollowingLoading ? (
                <p className="text-muted-foreground text-center">Loading feed...</p>
            ) : followingFeed.length > 0 ? (
                followingFeed.map((item) => (
                    item.type === 'product' ? (
                        <ProductCard key={`follow-product-${item.id}`} product={item} />
                    ) : (
                        <SocialPostCard key={`follow-social-${item.id}`} post={item} />
                    )
                ))
            ) : (
                <div className="text-center py-20 text-muted-foreground">
                    <Rss className="mx-auto h-12 w-12" />
                    <h3 className="mt-4 text-lg font-semibold">Your Feed is Quiet</h3>
                    <p className="mt-2 text-sm">
                        Follow people to see their posts and listings here.
                    </p>
                </div>
            )}
           </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
