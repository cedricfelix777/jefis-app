'use client';

import React, { useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { useFirebase, useCollection, useMemoFirebase } from '@/firebase';
import { collectionGroup, query, where, orderBy, limit } from 'firebase/firestore';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area';
import { cn } from '@/lib/utils';
import { Sparkles, Loader2, BookOpen } from 'lucide-react';
import Image from 'next/image';

interface StoriesBarProps {
    currentUserId: string;
    followingIds: string[];
}

/**
 * @fileOverview Horizontal Stories Bar for the Socialize tab.
 * Displays active ephemeral moments from the user's circle.
 */
export function StoriesBar({ currentUserId, followingIds }: StoriesBarProps) {
    const { firestore } = useFirebase();
    const router = useRouter();

    // Fetch active stories from people the user follows
    const storiesQuery = useMemoFirebase(() => {
        if (!firestore || !followingIds || followingIds.length === 0) return null;
        
        // Note: Firestore 'in' query supports up to 30 items.
        return query(
            collectionGroup(firestore, 'stories'),
            where('userId', 'in', followingIds.slice(0, 30)),
            where('status', '==', 'active'),
            where('expiresAt', '>', new Date()),
            orderBy('expiresAt', 'desc'),
            limit(20)
        );
    }, [firestore, followingIds]);

    const { data: stories, isLoading } = useCollection<any>(storiesQuery);

    // Group by user so each member only appears once in the bar
    const userStories = useMemo(() => {
        if (!stories) return [];
        const uniqueUsers = new Map();
        stories.forEach(s => {
            if (!uniqueUsers.has(s.userId)) {
                uniqueUsers.set(s.userId, s);
            }
        });
        return Array.from(uniqueUsers.values());
    }, [stories]);

    if (!followingIds || followingIds.length === 0) return null;

    return (
        <div className="space-y-3 mb-8">
            <div className="flex items-center justify-between px-1">
                <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground flex items-center gap-2">
                    <Sparkles className="h-3 w-3 text-primary" /> Recent Moments
                </h3>
            </div>
            
            <ScrollArea className="w-full whitespace-nowrap">
                <div className="flex gap-4 pb-4">
                    {isLoading ? (
                        <div className="flex gap-4">
                            {[1, 2, 3].map(i => (
                                <div key={i} className="w-16 h-20 rounded-2xl bg-muted animate-pulse shrink-0" />
                            ))}
                        </div>
                    ) : userStories.length > 0 ? (
                        userStories.map((story) => (
                            <button 
                                key={story.id}
                                onClick={() => router.push('/stories')}
                                className="group relative flex-shrink-0 w-16 h-24 flex flex-col items-center gap-2 animate-in zoom-in-95"
                            >
                                <div className="relative p-1 rounded-2xl border-2 border-primary group-hover:scale-105 transition-transform duration-300">
                                    <div className="w-14 h-16 relative rounded-xl overflow-hidden shadow-md">
                                        <Image 
                                            src={story.mediaUrl} 
                                            alt={story.userName} 
                                            fill
                                            sizes="64px"
                                            className="w-full h-full object-cover grayscale-[0.2] group-hover:grayscale-0 transition-all"
                                        />
                                        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                                    </div>
                                    <div className="absolute -bottom-1 left-1/2 -translate-x-1/2">
                                        <Avatar className="h-6 w-6 border-2 border-background shadow-lg">
                                            <AvatarImage src={story.userAvatar} />
                                            <AvatarFallback>{story.userName[0]}</AvatarFallback>
                                        </Avatar>
                                    </div>
                                </div>
                                <span className="text-[8px] font-black uppercase tracking-tighter truncate w-full text-center opacity-60 group-hover:opacity-100">
                                    {story.userName.split(' ')[0]}
                                </span>
                            </button>
                        ))
                    ) : (
                        <div className="flex items-center gap-4 px-2 py-4 opacity-30">
                            <div className="h-10 w-10 rounded-xl bg-muted flex items-center justify-center">
                                <BookOpen className="h-5 w-5" />
                            </div>
                            <p className="text-[10px] font-black uppercase tracking-widest italic">No active circles</p>
                        </div>
                    )}
                </div>
                <ScrollBar orientation="horizontal" className="hidden" />
            </ScrollArea>
        </div>
    );
}
