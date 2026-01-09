
'use client';

import { useState, useEffect } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ProductCard } from '@/components/product-card';
import { SocialPostCard } from '@/components/social-post-card';
import { products, type Product } from '@/lib/data';
import { socialPosts, type SocialPost } from '@/lib/social-data';
import { useLocalStorage } from '@/hooks/use-local-storage';
import { BookmarkX } from 'lucide-react';

export default function SavedPage() {
  const [savedProductIds, setSavedProductIds] = useLocalStorage<string[]>('saved-products', []);
  const [savedSocialPostIds, setSavedSocialPostIds] = useLocalStorage<string[]>('saved-social-posts', []);

  const [savedProducts, setSavedProducts] = useState<Product[]>([]);
  const [savedSocialPosts, setSavedSocialPosts] = useState<SocialPost[]>([]);

  // Use useEffect to filter data on the client-side to avoid hydration mismatches
  useEffect(() => {
    setSavedProducts(products.filter(p => savedProductIds.includes(p.id)));
  }, [savedProductIds]);

  useEffect(() => {
    setSavedSocialPosts(socialPosts.filter(p => savedSocialPostIds.includes(p.id)));
  }, [savedSocialPostIds]);


  return (
    <div className="container max-w-4xl mx-auto py-12 px-4 pb-24">
      <div className="text-left mb-12">
        <h1 className="text-4xl font-headline font-bold text-primary">Saved Items</h1>
        <p className="text-lg text-muted-foreground mt-2">
          Your collection of saved products and posts.
        </p>
      </div>

      <Tabs defaultValue="products" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="products">
            Products ({savedProducts.length})
          </TabsTrigger>
          <TabsTrigger value="social-posts">
            Social Posts ({savedSocialPosts.length})
          </TabsTrigger>
        </TabsList>
        <TabsContent value="products">
          <div className="mt-6">
            {savedProducts.length > 0 ? (
               <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
                {savedProducts.map((product) => (
                  <ProductCard key={`product-${product.id}`} product={product} />
                ))}
              </div>
            ) : (
                <div className="text-center py-20 text-muted-foreground">
                    <BookmarkX className="mx-auto h-12 w-12" />
                    <h3 className="mt-4 text-lg font-semibold">No Saved Products</h3>
                    <p className="mt-2 text-sm">
                        You haven&apos;t saved any products yet.
                    </p>
                </div>
            )}
          </div>
        </TabsContent>
        <TabsContent value="social-posts">
           <div className="space-y-6 mt-6 max-w-xl mx-auto">
            {savedSocialPosts.length > 0 ? (
                savedSocialPosts.map((post) => (
                    <SocialPostCard key={`social-${post.id}`} post={post} />
                ))
            ) : (
                <div className="text-center py-20 text-muted-foreground">
                    <BookmarkX className="mx-auto h-12 w-12" />
                    <h3 className="mt-4 text-lg font-semibold">No Saved Posts</h3>
                    <p className="mt-2 text-sm">
                        You haven&apos;t saved any social posts yet.
                    </p>
                </div>
            )}
           </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
