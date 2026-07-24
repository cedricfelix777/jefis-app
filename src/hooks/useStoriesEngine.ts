
'use client';

import { useState, useEffect, useMemo } from 'react';
import { collectionGroup, query, where, orderBy, onSnapshot, Timestamp } from 'firebase/firestore';
import { useFirebase } from '@/firebase';

/**
 * @fileOverview High-Fidelity Jefis Stories Lifecycle Engine.
 * Optimized with a Two-Tier Time Firewall (Firestore + Client-side Filter).
 * Hardened with Auth Readiness Guard and explicit scalar error property logging.
 * UPDATED: Consistently uses specific property mapping in error handler for visibility.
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
        // HARDENED: Query order matches explicit COLLECTION_GROUP index in firestore.indexes.json.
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
            // ENUMERABLE ERROR LOGGING: Capturing scalar properties explicitly for diagnostic precision.
            // Errors in Firestore are not fully enumerable; we must extract properties into a new object.
            console.error('❌ [Firestore Permission Audit] Stories Sync Failure Detail:', {
                code: error?.code || 'UNKNOWN_CODE',
                message: error?.message || 'No message provided by Firestore',
                path: 'collectionGroup("stories")',
                currentUser: user?.uid || 'NONE',
                stack: error?.stack || 'No stack trace available'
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
