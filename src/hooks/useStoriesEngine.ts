'use client';

import { useState, useEffect, useMemo } from 'react';
import { collectionGroup, query, where, orderBy, onSnapshot, Timestamp, limit } from 'firebase/firestore';
import { onAuthStateChanged } from 'firebase/auth';
import { useFirebase } from '@/firebase';

/**
 * @fileOverview High-Fidelity Jefis Stories Lifecycle Engine.
 * Optimized with a Two-Tier Time Firewall (Firestore + Client-side Filter).
 * Hardened with Graceful Permission Handling for sub-second signal recovery.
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
    const { firestore, auth } = useFirebase() || {};
    const [rawStories, setRawStories] = useState<StoryNode[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        if (!firestore || !auth) return;

        // 🛑 1. IDENTITY FIREWALL: Gate all data nodes with Auth state
        const unsubscribeAuth = onAuthStateChanged(auth, (user) => {
            if (!user) {
                setRawStories([]);
                setIsLoading(false);
                return;
            }

            try {
                // 2. TIER 1: THE EPHEMERAL FIREWALL
                const now = new Date();
                const q = query(
                    collectionGroup(firestore, 'stories'),
                    where('expiresAt', '>', Timestamp.fromDate(now)),
                    orderBy('expiresAt', 'asc'),
                    limit(50)
                );

                // 3. ESTABLISH SIGNAL LISTENER
                const unsubscribeSnapshot = onSnapshot(q, (snapshot) => {
                    const fetchedNodes = snapshot.docs.map(doc => ({ 
                        id: doc.id, 
                        ...doc.data() 
                    } as StoryNode));

                    // TIER 2: LOCAL VALIDATION
                    const absoluteThreshold = Date.now();
                    const validatedNodes = fetchedNodes.filter(node => {
                        const nodeExp = node.expiresAt?.toMillis?.() || new Date(node.expiresAt as any).getTime();
                        return nodeExp >= absoluteThreshold;
                    });

                    setRawStories(validatedNodes);
                    setIsLoading(false);
                }, (error: any) => {
                    // 🛡️ GRACEFUL RECOVERY: Detect and handle permission-denied without crashing
                    if (error.code === 'permission-denied') {
                        console.warn(`Jefis Signal: Stories access restricted. Code: [${error.code}]`);
                        setRawStories([]); // Clear state to avoid stale/locked data display
                    } else {
                        console.error(`❌ Stories Sync Failure: Code: [${error.code}] Message: [${error.message}]`);
                    }
                    setIsLoading(false);
                });

                return () => unsubscribeSnapshot();
            } catch (e: any) {
                console.error("Critical Failure in Stories Node Initialization:", e.message);
                setIsLoading(false);
            }
        });

        return () => unsubscribeAuth();
    }, [firestore, auth]);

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
            stories: nodes.sort((a, b) => {
                const timeA = a.createdAt?.toMillis?.() || 0;
                const timeB = b.createdAt?.toMillis?.() || 0;
                return timeB - timeA;
            })
        }));
    }, [stories]);

    return { 
        stories, 
        storyGroups, 
        isLoading,
        isEmpty: !isLoading && stories.length === 0
    };
}