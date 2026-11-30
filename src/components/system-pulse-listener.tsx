"use client";

import { useEffect } from 'react';
import { useFirebase } from '@/firebase';
import { viewBatcher } from '@/lib/view-batcher';

/**
 * @fileOverview Global System Pulse Monitor.
 * Handles background maintenance tasks like flushing the view count queue
 * and synchronizing transient ecosystem states.
 */
export function SystemPulseListener() {
    const firebase = useFirebase();
    const firestore = firebase?.firestore;

    useEffect(() => {
        if (!firestore) return;

        // 1. Scheduled Flush Node: Every 30s
        const interval = setInterval(() => {
            viewBatcher.flush(firestore);
        }, 30000);

        // 2. Tab Departure Node: Flush before node unmounts or backgrounded
        const handleVisibilityChange = () => {
            if (document.visibilityState === 'hidden') {
                viewBatcher.flush(firestore);
            }
        };

        const handleUnload = () => {
            viewBatcher.flush(firestore);
        };

        window.addEventListener('visibilitychange', handleVisibilityChange);
        window.addEventListener('beforeunload', handleUnload);

        return () => {
            clearInterval(interval);
            window.removeEventListener('visibilitychange', handleVisibilityChange);
            window.removeEventListener('beforeunload', handleUnload);
            viewBatcher.flush(firestore);
        };
    }, [firestore]);

    return null;
}
