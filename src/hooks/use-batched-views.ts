'use client';

import { useEffect, useRef, useCallback } from "react";
import { doc, writeBatch, increment } from "firebase/firestore";
import { firestore } from "@/firebase";

interface UseBatchedViewsOptions {
  collectionName?: string; // e.g., "reels", "socialPosts", or "listings"
  flushIntervalMs?: number; // How often to send updates (default: 20s)
  maxBatchSize?: number;    // Flush immediately if queue hits this size
}

/**
 * @fileOverview High-Performance Hook to queue client-side view counts and batch write them to Firestore.
 * Optimizes write costs by reducing individual network handshakes.
 */
export function useBatchedViews({
  collectionName = "reels",
  flushIntervalMs = 20000, // 20 seconds
  maxBatchSize = 15,       // Max items before forced flush
}: UseBatchedViewsOptions = {}) {
  // Map of documentId -> viewCount increment in current buffer window
  const pendingViewsRef = useRef<Map<string, number>>(new Map());
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  /**
   * Flushes all queued views to Firestore in a single writeBatch operation.
   */
  const flushViews = useCallback(async () => {
    if (!firestore || pendingViewsRef.current.size === 0) return;

    // Snapshot current queue and clear reference immediately to catch new views
    const viewsToFlush = new Map(pendingViewsRef.current);
    pendingViewsRef.current.clear();

    try {
      const batch = writeBatch(firestore);

      viewsToFlush.forEach((count, docId) => {
        const docRef = doc(firestore, collectionName, docId);
        // Atomically increment viewCount on the target document
        batch.update(docRef, {
          views: increment(count),
        });
      });

      await batch.commit();
      console.log(`[useBatchedViews:${collectionName}] Flushed views for ${viewsToFlush.size} node(s).`);
    } catch (error) {
      console.error(`[useBatchedViews:${collectionName}] Error flushing view batch:`, error);
      // Fallback: re-add failed views back into the pending queue for next pulse
      viewsToFlush.forEach((count, docId) => {
        const existing = pendingViewsRef.current.get(docId) || 0;
        pendingViewsRef.current.set(docId, existing + count);
      });
    }
  }, [collectionName]);

  /**
   * Track a view for a given item ID.
   * Call this when a node meets your visibility threshold.
   */
  const recordView = useCallback(
    (docId: string) => {
      if (!docId) return;

      const currentCount = pendingViewsRef.current.get(docId) || 0;
      pendingViewsRef.current.set(docId, currentCount + 1);

      // Flush immediately if buffer reaches max size limit
      if (pendingViewsRef.current.size >= maxBatchSize) {
        flushViews();
      }
    },
    [maxBatchSize, flushViews]
  );

  // Setup periodic background flush interval & unmount handler
  useEffect(() => {
    timerRef.current = setInterval(() => {
      flushViews();
    }, flushIntervalMs);

    // Flush any remaining views when user navigates away or closes tab
    const handleBeforeUnload = () => {
      flushViews();
    };

    window.addEventListener("beforeunload", handleBeforeUnload);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      window.removeEventListener("beforeunload", handleBeforeUnload);
      // Flush on unmount
      flushViews();
    };
  }, [flushIntervalMs, flushViews]);

  return { recordView, flushViews };
}
