'use client';

import { useState, useEffect, useMemo } from 'react';
import { collectionGroup, query, where, orderBy, onSnapshot, Timestamp } from 'firebase/firestore';
import { useFirebase } from '@/firebase';

/**
 * @fileOverview High-Fidelity Jefis Stories Lifecycle Engine.
 * Optimized with a Two-Tier Time Firewall (Firestore + Client-side Filter).
 * Hardened with Auth Readiness Guard and detailed diagnostic logging.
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
        
        if (!user) {
            console.log('[StoriesEngine] User unauthenticated. Suspending sync node.');
            setRawStories([]);
            setIsLoading(false);
            return;
        }

        // TIER 1: THE 24-HOUR ABSOLUTE TIME FIREWALL (Firestore Query)
        const thresholdDate = new Date(Date.now() - 24 * 60 * 60 * 1000);
        
        const q = query(
            collectionGroup(firestore, 'stories'),
            where('status', '==', 'active'),
            where('createdAt', '>=', Timestamp.fromDate(thresholdDate)),
            orderBy('createdAt', 'desc')
        );

        // DIAGNOSTIC LOGGING: Pulse verification
        console.log(`[StoriesEngine] Initiating sync for user: ${user.uid}`);

        const unsubscribe = onSnapshot(q, (snapshot) => {
            const fetchedNodes = snapshot.docs.map(doc => ({ 
                id: doc.id, 
                ...doc.data() 
            } as StoryNode));

            // TIER 2: STRUCTURAL SAFETY SHIELD
            const absoluteThreshold = Date.now() - 86400000;
            const validatedNodes = fetchedNodes.filter(node => {
                const nodeTime = node.createdAt?.toMillis?.() || new Date(node.createdAt as any).getTime();
                return nodeTime >= absoluteThreshold;
            });

            setRawStories(validatedNodes);
            setIsLoading(false);
        }, (error: any) => {
            console.error("❌ [Firestore Permission Audit] Stories Sync Failure Detail:", {
                code: error.code,
                message: error.message,
                path: 'collectionGroup("stories")',
                authId: user?.uid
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
            stories: nodes.sort((a, b) => a.createdAt.toMillis() - b.createdAt.toMillis())
        }));
    }, [stories]);

    return { 
        stories, 
        storyGroups, 
        isLoading,
        isEmpty: !isLoading && stories.length === 0
    };
}
