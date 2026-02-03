
'use client';

import { SocialPostCard } from "@/components/social-post-card";
import { socialPosts } from "@/lib/social-data";
import { ReelsRow } from "@/components/reels-row";
import React from 'react';

export default function SocializePage() {
    const firstPost = socialPosts.slice(0, 1);
    const remainingPosts = socialPosts.slice(1);

    return (
      <div className="container max-w-xl mx-auto py-8 px-4 pb-24">
        <h1 className="text-4xl font-headline font-bold mb-8 text-primary">Socialize</h1>
        <div className="space-y-6">
            {firstPost.map(post => <SocialPostCard key={post.id} post={post} />)}
            
            <div className="py-6">
                <ReelsRow type="social" />
            </div>

            {remainingPosts.map(post => <SocialPostCard key={post.id} post={post} />)}
        </div>
      </div>
    );
  }
