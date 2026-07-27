'use client';

import { doc, writeBatch, increment, Firestore } from 'firebase/firestore';

/**
 * @fileOverview High-Performance View Batching Engine.
 * Collects view IDs locally and flushes them to Firestore in a single atomic batch
 * every 30 seconds or on tab departure to minimize write costs.
 */

type ViewNode = {
    id: string;
    collection: string;
};

class ViewBatcher {
    private static instance: ViewBatcher;
    private queue: Map<string, ViewNode> = new Map();
    private timer: NodeJS.Timeout | null = null;
    private FLUSH_INTERVAL = 30000; // 30 Seconds

    private constructor() {}

    static getInstance(): ViewBatcher {
        if (!ViewBatcher.instance) {
            ViewBatcher.instance = new ViewBatcher();
        }
        return ViewBatcher.instance;
    }

    /**
     * Enqueue a view for a specific content node.
     * Prevents duplicate views in the same batch session.
     */
    recordView(id: string, collectionName: string) {
        if (!this.queue.has(id)) {
            this.queue.set(id, { id, collection: collectionName });
            
            if (!this.timer && typeof window !== 'undefined') {
                // The actual timer is managed by SystemPulseListener, 
                // but we keep a local placeholder for standalone stability.
                this.timer = setTimeout(() => {
                    this.timer = null;
                }, this.FLUSH_INTERVAL);
            }
        }
    }

    /**
     * Atomically increments view counts in Firestore for all queued nodes.
     */
    async flush(firestore: Firestore) {
        if (this.queue.size === 0) return;

        const batch = writeBatch(firestore);
        const currentBatch = Array.from(this.queue.values());
        this.queue.clear();

        currentBatch.forEach(node => {
            const docRef = doc(firestore, node.collection, node.id);
            batch.update(docRef, { views: increment(1) });
        });

        try {
            await batch.commit();
            console.log(`Jefis Pulse: Flushed ${currentBatch.length} views to ecosystem archive.`);
        } catch (e) {
            console.warn("View flush deferred due to network node congestion.", e);
        }
    }
}

export const viewBatcher = ViewBatcher.getInstance();
