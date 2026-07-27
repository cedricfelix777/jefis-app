'use client';

import { useState, useEffect, useMemo } from 'react';
import { collectionGroup, query, where, orderBy, onSnapshot, Timestamp } from 'firebase/firestore';
import { useFirebase } from '@/firebase';

/**
 * @fileOverview High-Fidelity Jefis Stories Lifecycle Engine.
 * Optimized with a Two-Tier Time Firewall (Firestore + Client-side Filter).
 * Hardened with Auth Readiness Guard and detailed diagnostic error logging.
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
        // AUTH READINESS GUARD: Prevents permission errors before identity node is established
        if (!firestore || isUserLoading) return;
        
        // STRICT NULL-SAFE AUTH CHECK: Strictly unsubscribes/stops when unauthenticated
        if (!user) {
            setRawStories([]);
            setIsLoading(false);
            return;
        }

        // TIER 1: THE EPHEMERAL FIREWALL (Firestore Query)
        // Requires composite index: collectionGroup(stories), expiresAt ASC, createdAt DESC
        const now = new Date();
        const q = query(
            collectionGroup(firestore, 'stories'),
            where('expiresAt', '>', Timestamp.fromDate(now)),
            orderBy('expiresAt', 'asc'),
            orderBy('createdAt', 'desc')
        );

        const unsubscribe = onSnapshot(q, (snapshot) => {
            const fetchedNodes = snapshot.docs.map(doc => ({ 
                id: doc.id, 
                ...doc.data() 
            } as StoryNode));

            // TIER 2: STRUCTURAL SAFETY SHIELD
            // Final validation to ensure zero-leak of expired content in edge cases
            const absoluteThreshold = Date.now();
            const validatedNodes = fetchedNodes.filter(node => {
                const nodeExp = node.expiresAt?.toMillis?.() || new Date(node.expiresAt as any).getTime();
                return nodeExp >= absoluteThreshold;
            });

            setRawStories(validatedNodes);
            setIsLoading(false);
        }, (error: any) => {
            // DIAGNOSTIC AUDIT LOGGING: Pinpoints exact failure reason
            console.error(`❌ [Firestore Permission Audit] Stories Sync Failure:`, {
                code: error?.code,
                message: error?.message,
                path: 'collectionGroup("stories")',
                userId: user?.uid,
                timestamp: new Date().toISOString()
            });
            setIsLoading(false);
        });

        return () => unsubscribe();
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