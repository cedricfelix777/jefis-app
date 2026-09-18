'use client';

import React, { useState, useEffect } from 'react';
import dynamic from 'next/dynamic';
import { useRouter } from 'next/navigation';
import { createResilientLoader } from '@/lib/safe-dynamic';

/**
 * @fileOverview Strategic System Deferral Node.
 * Hardened with resilient chunk loading and automatic recovery for proxied environments.
 */

// RESILIENCE WRAPPER: Handles terminal chunk failures by triggering a reload
const wrapResilient = (importFn: () => Promise<any>, label: string) => {
  return createResilientLoader(importFn)().catch((err) => {
    console.error(`❌ [Jefis Sync] ${label} node failed to resolve:`, err);
    
    // Recovery Protocol: If chunk is missing/mismatched, force a fresh manifest sync
    if (typeof window !== 'undefined' && (err.name === 'ChunkLoadError' || err.message?.includes('chunk'))) {
      console.warn("Signal Mismatch: Triggering Ecosystem Re-sync...");
      window.location.reload();
    }
    
    return { default: () => null };
  });
};

const InteractionListener = dynamic(
  () => wrapResilient(() => import('@/components/interaction-listener').then(m => m.InteractionListener), 'InteractionListener'), 
  { ssr: false }
);

const SystemPulseListener = dynamic(
  () => wrapResilient(() => import('@/components/system-pulse-listener').then(m => m.SystemPulseListener), 'SystemPulseListener'),
  { ssr: false }
);

const ServiceWorkerRegistrar = dynamic(
  () => wrapResilient(() => import('@/components/service-worker-registrar').then(m => m.ServiceWorkerRegistrar), 'ServiceWorkerRegistrar'),
  { ssr: false }
);

const CallProvider = dynamic(
  () => wrapResilient(() => import('@/components/call-provider').then(m => m.CallProvider), 'CallProvider'),
  { ssr: false }
);

const FloatingButtons = dynamic(
  () => wrapResilient(() => import('@/components/ui/floating-buttons').then(m => m.FloatingButtons), 'FloatingButtons'),
  { ssr: false }
);

export default function DeferredBackgroundServices() {
    const [shouldLoad, setShouldLoad] = useState(false);
    const router = useRouter();

    useEffect(() => {
        const triggerDeferral = () => {
            // Priority Hydration Gate: Wait for browser to be truly idle
            if (typeof window !== 'undefined' && 'requestIdleCallback' in window) {
                (window as any).requestIdleCallback(() => {
                    setShouldLoad(true);
                    
                    // Background Prefetch Node: Warm up the cache for high-frequency segments
                    router.prefetch('/reels/');
                    router.prefetch('/socialize/');
                    router.prefetch('/gaming/');
                    router.prefetch('/publish/');
                    router.prefetch('/messages/');
                }, { timeout: 2000 });
            } else {
                // Fallback for non-supporting nodes
                setTimeout(() => setShouldLoad(true), 2000);
            }
        };

        // Delayed Pulse: 1.5s delay to ensure first paint is established
        const timer = setTimeout(triggerDeferral, 1500);
        return () => clearTimeout(timer);
    }, [router]);

    if (!shouldLoad) return null;

    return (
        <>
            <InteractionListener />
            <SystemPulseListener />
            <ServiceWorkerRegistrar />
            <CallProvider />
            <FloatingButtons />
        </>
    );
}
