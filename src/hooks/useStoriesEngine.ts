'use client';

import { useState, useEffect, useMemo } from 'react';
import { collectionGroup, query, where, orderBy, onSnapshot, Timestamp } from 'firebase/firestore';
import { useFirebase } from '@/firebase';

/**
 * @fileOverview High-Fidelity Jefis Stories Lifecycle Engine.
 * Optimized with a Two-Tier Time Firewall (Firestore + Client-side Filter).
 * Engineered for Next.js 15 / React 19 with strict memory cleanup.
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
        // Strictly fetch nodes archived within the last 24 hours
        const thresholdDate = new Date(Date.now() - 24 * 60 * 60 * 1000);
        
        const q = query(
            collectionGroup(firestore, 'stories'),
            where('status', '==', 'active'),
            where('createdAt', '>=', Timestamp.fromDate(thresholdDate)),
            orderBy('createdAt', 'desc')
        );

        const unsubscribe = onSnapshot(q, (snapshot) => {
            const fetchedNodes = snapshot.docs.map(doc => ({ 
                id: doc.id, 
                ...doc.data() 
            } as StoryNode));

            // TIER 2: STRUCTURAL SAFETY SHIELD (Client-side Filter)
            // Hardened pass to purge expired nodes if hardware clock is misaligned
            const absoluteThreshold = Date.now() - 86400000;
            const validatedNodes = fetchedNodes.filter(node => {
                const nodeTime = node.createdAt?.toMillis?.() || new Date(node.createdAt as any).getTime();
                return nodeTime >= absoluteThreshold;
            });

            // RUNTIME STABILITY DIAGNOSTIC LOGS
            if (process.env.NODE_ENV === 'development') {
                console.group('🌿 Jefis Stories Audit');
                console.log('Pulse Triggered:', new Date().toLocaleTimeString());
                console.log('Total Raw Nodes:', fetchedNodes.length);
                console.log('Validated Sync Nodes:', validatedNodes.length);
                
                const staleCount = fetchedNodes.length - validatedNodes.length;
                if (staleCount > 0) {
                    console.warn(`🛡️ Security Guard: ${staleCount} stale nodes detected and dropped from memory.`);
                }
                console.groupEnd();
            }

            setRawStories(validatedNodes);
            setIsLoading(false);
        }, (error) => {
            console.error("Ecosystem Stories Sync Failure:", error);
            setIsLoading(false);
        });

        // ROBUST CLEANUP PROTOCOL
        return () => unsubscribe();
    }, [firestore]);

    // Derived Logic for Circle Discovery
    const stories = useMemo(() => {
        if (!followingIds) return rawStories;
        // In a high-fidelity circle feed, we include self + following list
        return rawStories.filter(s => followingIds.includes(s.userId));
    }, [rawStories, followingIds]);

    // Grouping logic for Story Carousel UI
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
