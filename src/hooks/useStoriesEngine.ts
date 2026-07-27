'use client';

import { useState, useEffect, useMemo } from 'react';
import { collectionGroup, query, where, orderBy, onSnapshot, Timestamp, limit } from 'firebase/firestore';
import { useFirebase } from '@/firebase';

/**
 * @fileOverview High-Fidelity Jefis Stories Lifecycle Engine.
 * Optimized with a Two-Tier Time Firewall (Firestore + Client-side Filter).
 * Hardened with Auth Readiness Guard and Production Read Limits.
 */

export interface StoryNode {
    id: string;
    userId: string;
    userName: string;
    userAvatar: string;
    mediaUrl: string;
    mediaType: 'image' | 'video';
    caption?: string;
    createdAt: Timestamp;
    expiresAt: Timestamp;
    status: 'active' | 'expired';
    [key: string]: any;
}

export function useStoriesEngine(followingIds?: string[]) {
    const { firestore, user, isUserLoading } = useFirebase() || {};
    const [rawStories, setRawStories] = useState<StoryNode[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        // 🛑 1. GUARD: Do not query Firestore if auth state is still loading
        if (isUserLoading || !firestore) return;
        
        // 🛑 2. IDENTITY GUARD: Clear state and return if no authenticated user exists
        if (!user) {
            setRawStories([]);
            setIsLoading(false);
            return;
        }

        try {
            // 3. TIER 1: THE EPHEMERAL FIREWALL
            const now = new Date();
            const q = query(
                collectionGroup(firestore, 'stories'),
                where('expiresAt', '>', Timestamp.fromDate(now)),
                orderBy('expiresAt', 'asc'),
                orderBy('createdAt', 'desc'),
                limit(50)
            );

            // 4. Attach real-time listener with explicit diagnostic error handling
            const unsubscribe = onSnapshot(q, (snapshot) => {
                const fetchedNodes = snapshot.docs.map(doc => ({ 
                    id: doc.id, 
                    ...doc.data() 
                } as StoryNode));

                // TIER 2: STRUCTURAL SAFETY SHIELD (Local verification)
                const absoluteThreshold = Date.now();
                const validatedNodes = fetchedNodes.filter(node => {
                    const nodeExp = node.expiresAt?.toMillis?.() || new Date(node.expiresAt as any).getTime();
                    return nodeExp >= absoluteThreshold;
                });

                setRawStories(validatedNodes);
                setIsLoading(false);
            }, (error: any) => {
                // Formatting clean error output for diagnostic auditing
                console.error(`❌ [Firestore Permission Audit] Stories Sync Failure:`, {
                    code: error.code,
                    message: error.message,
                    userId: user?.uid
                });
                setIsLoading(false);
            });

            // 5. CLEANUP: Mandatory listener unmounting
            return () => unsubscribe();
        } catch (e) {
            console.error("Critical Failure in Stories Node Initialization:", e);
            setIsLoading(false);
        }
    }, [firestore, user, isUserLoading]);

    const stories = useMemo(() => {
        if (!followingIds) return rawStories;
        return rawStories.filter(s => followingIds.includes(s.userId));
    }, [rawStories, followingIds]);

    const storyGroups = useMemo(() => {
        const groups: Record<string, StoryNode[]> = {};
        stories.forEach(s => {
            if (!groups[s.userId]) groups[s.userId] = [];
            groups[s.userId].push(s);
        });
        
        return Object.entries(groups).map(([userId, nodes]) => ({
            userId,
            userName: nodes[0].userName,
            userAvatar: nodes[0].userAvatar,
            stories: nodes.sort((a, b) => b.createdAt.toMillis() - a.createdAt.toMillis())
        }));
    }, [stories]);

    return { 
        stories, 
        storyGroups, 
        isLoading,
        isEmpty: !isLoading && stories.length === 0
    };
}
