'use client';

import React, { useState, useEffect } from 'react';
import dynamic from 'next/dynamic';
import { useRouter } from 'next/navigation';

/**
 * @fileOverview Strategic System Deferral Node.
 * Hardened with ChunkLoadError handling to prevent fatal crashes if network chunks fail.
 * Utilizes 'requestIdleCallback' to ensure initial hydration is 100% focused on UI.
 */

// Robust Dynamic Loaders with Graceful Fallbacks
const InteractionListener = dynamic(
  () => import('@/components/interaction-listener')
    .then(m => m.InteractionListener)
    .catch((err) => {
      console.error('Ecosystem Signal: InteractionListener chunk failed to load.', err);
      return () => null;
    }), 
  { ssr: false }
);

const ServiceWorkerRegistrar = dynamic(
  () => import('@/components/service-worker-registrar')
    .then(m => m.ServiceWorkerRegistrar)
    .catch((err) => {
      console.error('Ecosystem Signal: ServiceWorkerRegistrar chunk failed to load.', err);
      return () => null;
    }),
  { ssr: false }
);

const CallProvider = dynamic(
  () => import('@/components/call-provider')
    .then(m => m.CallProvider)
    .catch((err) => {
      console.error('Ecosystem Signal: CallProvider chunk failed to load.', err);
      return () => null;
    }),
  { ssr: false }
);

const FloatingButtons = dynamic(
  () => import('@/components/ui/floating-buttons')
    .then(m => m.FloatingButtons)
    .catch((err) => {
      console.error('Ecosystem Signal: FloatingButtons chunk failed to load.', err);
      return () => null;
    }),
  { ssr: false }
);

export default function DeferredBackgroundServices() {
    const [shouldLoad, setShouldLoad] = useState(false);
    const router = useRouter();

    useEffect(() => {
        const trigger = () => {
            if (typeof window !== 'undefined' && 'requestIdleCallback' in window) {
                // Secondary Pulse: Load heavy logic and prefetch only when main thread is idle
                (window as any).requestIdleCallback(() => {
                    setShouldLoad(true);
                    
                    // Idle Prefetch Node: Preparing high-fidelity segments in the background
                    router.prefetch('/reels');
                    router.prefetch('/socialize');
                    router.prefetch('/gaming');
                    router.prefetch('/publish');
                }, { timeout: 5000 });
            } else {
                setTimeout(() => {
                    setShouldLoad(true);
                }, 3000);
            }
        };

        // Delay background execution until initial paint node is verified stable
        const timer = setTimeout(trigger, 1500);
        return () => clearTimeout(timer);
    }, [router]);

    if (!shouldLoad) return null;

    return (
        <>
            <InteractionListener />
            <ServiceWorkerRegistrar />
            <CallProvider />
            <FloatingButtons />
        </>
    );
}
