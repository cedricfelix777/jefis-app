
'use client';

import { useState, useEffect, useMemo } from 'react';
import { collectionGroup, query, where, orderBy, onSnapshot, Timestamp } from 'firebase/firestore';
import { useFirebase } from '@/firebase';

/**
 * @fileOverview High-Fidelity Jefis Stories Lifecycle Engine.
 * Optimized with a Two-Tier Time Firewall (Firestore + Client-side Filter).
 * Hardened with detailed diagnostic logging for permission audit.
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
    const { firestore } = useFirebase() || {};
    const [rawStories, setRawStories] = useState<StoryNode[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        if (!firestore) return;

        // TIER 1: THE 24-HOUR ABSOLUTE TIME FIREWALL (Firestore Query)
        const thresholdDate = new Date(Date.now() - 24 * 60 * 60 * 1000);
        
        const q = query(
            collectionGroup(firestore, 'stories'),
            where('status', '==', 'active'),
            where('createdAt', '>=', Timestamp.fromDate(thresholdDate)),
            orderBy('createdAt', 'desc')
        );

        // DIAGNOSTIC LOGGING: Pulse verification
        console.log('[Firestore Query Target] Collection Group: stories', {
            where: [
                ['status', '==', 'active'],
                ['createdAt', '>=', thresholdDate.toISOString()]
            ],
            orderBy: [['createdAt', 'desc']]
        });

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
            console.error("❌ [Firestore Permission Audit] Stories Sync Failure:", {
                code: error.code,
                message: error.message,
                path: 'collectionGroup("stories")'
            });
            setIsLoading(false);
        });

        return () => unsubscribe();
    }, [firestore]);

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
