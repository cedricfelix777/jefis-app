'use client';

import { useState, useEffect, useMemo } from 'react';
import { collectionGroup, query, where, orderBy, onSnapshot, Timestamp, limit } from 'firebase/firestore';
import { onAuthStateChanged } from 'firebase/auth';
import { useFirebase } from '@/firebase';

/**
 * @fileOverview High-Fidelity Jefis Stories Lifecycle Engine.
 * Optimized with a Two-Tier Time Firewall (Firestore + Client-side Filter).
 * Hardened with limit(12) pagination and absolute unmount cleanup.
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

        // IDENTITY FIREWALL: Wrap the entire signal listener in auth state
        const unsubscribeAuth = onAuthStateChanged(auth, (user) => {
            if (!user) {
                setRawStories([]);
                setIsLoading(false);
                return;
            }

            try {
                // THE EPHEMERAL FIREWALL: Only fetch active, future-expiring nodes
                const now = new Date();
                const q = query(
                    collectionGroup(firestore, 'stories'),
                    where('status', '==', 'active'),
                    where('expiresAt', '>', Timestamp.fromDate(now)),
                    orderBy('expiresAt', 'asc'),
                    limit(12) // PAGINATION NODE: Capped at 12 for initial pulse
                );

                // ESTABLISH SIGNAL LISTENER
                const unsubscribeSnapshot = onSnapshot(q, (snapshot) => {
                    const fetchedNodes = snapshot.docs.map(doc => ({ 
                        id: doc.id, 
                        ...doc.data() 
                    } as StoryNode));

                    // SECONDARY LOCAL VALIDATION: Final time-check before hydration
                    const absoluteThreshold = Date.now();
                    const validatedNodes = fetchedNodes.filter(node => {
                        const nodeExp = node.expiresAt?.toMillis?.() || new Date(node.expiresAt as any).getTime();
                        return nodeExp >= absoluteThreshold;
                    });

                    setRawStories(validatedNodes);
                    setIsLoading(false);
                }, (error: any) => {
                    // GRACEFUL PERMISSION RECOVERY
                    if (error.code === 'permission-denied') {
                        console.warn(`Jefis Signal: Stories access restricted. Code: [${error.code}] Message: [${error.message}]`);
                        setRawStories([]); 
                    } else {
                        console.error(`❌ Stories Sync Failure:`, error);
                    }
                    setIsLoading(false);
                });

                // RECURSIVE CLEANUP: Ensure the snapshot listener is purged when auth changes
                return () => unsubscribeSnapshot();
            } catch (e: any) {
                console.error("Critical Failure in Stories Node Initialization:", e.message);
                setIsLoading(false);
            }
        });

        // ABSOLUTE UNMOUNT CLEANUP
        return () => unsubscribeAuth();
    }, [firestore, auth]);

    const stories = useMemo(() => {
        if (!followingIds || followingIds.length === 0) return rawStories;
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