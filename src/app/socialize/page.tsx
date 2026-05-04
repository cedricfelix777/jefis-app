
'use client';

import { SocialPostCard } from "@/components/social-post-card";
import { socialPosts } from "@/lib/social-data";
import { ReelsRow } from "@/components/reels-row";
import React from 'react';
import { useSearchParams } from 'next/navigation';
import { countries } from "@/lib/location-data";
import { MapPin } from "lucide-react";

export default function SocializePage() {
    const searchParams = useSearchParams();
    const countryCode = searchParams.get('country') || 'global';
    const regionQuery = searchParams.get('region') || '';
    const searchQuery = searchParams.get('query')?.toLowerCase() || '';

    const filteredPosts = socialPosts.filter(post => {
        // 1. Text Search
        let textMatch = true;
        if (searchQuery) {
            textMatch = post.content.toLowerCase().includes(searchQuery) || 
                        post.userName.toLowerCase().includes(searchQuery);
        }

        // 2. Location Filtering (Prototype Logic)
        let locationMatch = true;
        if (countryCode !== 'global') {
            const countryName = countries.find(c => c.code === countryCode)?.name.toLowerCase() || "";
            // Assuming social data would have location in a real scenario
            // For now, we simulate matching based on the country name appearing in the content (hashtags/mentions)
            // or just allow all posts in this prototype unless strict rules are added
        }

        return textMatch && locationMatch;
    });

    const firstPost = filteredPosts.slice(0, 1);
    const remainingPosts = filteredPosts.slice(1);

    const currentCountryName = countries.find(c => c.code === countryCode)?.name || 'Global';

    return (
      <div className="container max-w-xl mx-auto py-8 px-4 pb-24">
        <div className="flex flex-col gap-1 mb-8">
            <h1 className="text-4xl font-headline font-bold text-primary">Socialize</h1>
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground font-bold uppercase tracking-widest">
                <MapPin className="h-3 w-3" />
                {currentCountryName}{regionQuery ? ` / ${regionQuery.replace(/-/g, ' ')}` : ''}
            </div>
        </div>
        
        <div className="space-y-6">
            {filteredPosts.length > 0 ? (
                <>
                    {firstPost.map(post => <SocialPostCard key={post.id} post={post} />)}
                    
                    <div className="py-6">
                        <ReelsRow type="social" />
                    </div>

                    {remainingPosts.map(post => <SocialPostCard key={post.id} post={post} />)}
                </>
            ) : (
                <div className="py-24 text-center text-muted-foreground italic bg-muted/20 rounded-[2rem] border-2 border-dashed">
                    No posts found for this location or search term.
                </div>
            )}
        </div>
      </div>
    );
  }
