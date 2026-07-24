
'use client';

import { useState, useEffect, useMemo } from 'react';
import { collectionGroup, query, where, orderBy, onSnapshot, Timestamp } from 'firebase/firestore';
import { useFirebase } from '@/firebase';

/**
 * @fileOverview High-Fidelity Jefis Stories Lifecycle Engine.
 * Optimized with a Two-Tier Time Firewall (Firestore + Client-side Filter).
 * Hardened with Auth Readiness Guard and detailed descriptive error logging.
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
            console.log('[StoriesEngine] Waiting for user authentication...');
            setRawStories([]);
            setIsLoading(false);
            return;
        }

        // TIER 1: THE EPHEMERAL FIREWALL (Firestore Query)
        // Uses expiresAt for efficient server-side filtering of active moments.
        // Index Order: expiresAt (ASC) -> createdAt (DESC)
        const now = new Date();
        const q = query(
            collectionGroup(firestore, 'stories'),
            where('expiresAt', '>', Timestamp.fromDate(now)),
            orderBy('expiresAt', 'asc'),
            orderBy('createdAt', 'desc')
        );

        // DIAGNOSTIC LOGGING: Pulse verification
        console.log('[StoriesEngine] Initiating story sync for user:', user.uid);

        const unsubscribe = onSnapshot(q, (snapshot) => {
            const fetchedNodes = snapshot.docs.map(doc => ({ 
                id: doc.id, 
                ...doc.data() 
            } as StoryNode));

            // TIER 2: STRUCTURAL SAFETY SHIELD
            // Verification node to ensure zero-leak of expired content.
            const absoluteThreshold = Date.now();
            const validatedNodes = fetchedNodes.filter(node => {
                const nodeExp = node.expiresAt?.toMillis?.() || new Date(node.expiresAt as any).getTime();
                return nodeExp >= absoluteThreshold;
            });

            setRawStories(validatedNodes);
            setIsLoading(false);
        }, (error: any) => {
            // DESCRIPTIVE ERROR LOGGING: Capturing explicit properties to prevent empty {} logs.
            // We log the scalar properties as a formatted string to ensure visibility in all console environments.
            const errorSummary = `❌ [Firestore Permission Audit] Stories Sync Failure: [${error?.code || 'unknown'}] ${error?.message || 'No details'}`;
            console.error(errorSummary, {
                code: error?.code,
                message: error?.message,
                path: 'collectionGroup("stories")',
                userId: user?.uid,
                timestamp: new Date().toISOString()
            });
            setIsLoading(false);
        });

        return () => {
            console.log('[StoriesEngine] De-synchronizing story socket.');
            unsubscribe();
        };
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
