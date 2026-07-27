'use client';

import React, { useState, useEffect } from 'react';
import dynamic from 'next/dynamic';
import { useRouter } from 'next/navigation';

/**
 * @fileOverview Strategic System Deferral Node.
 * Hardened with requestIdleCallback to ensure the main thread prioritizes UI hydration.
 */

const InteractionListener = dynamic(
  () => import('@/components/interaction-listener').then(m => m.InteractionListener), 
  { ssr: false }
);

const SystemPulseListener = dynamic(
  () => import('@/components/system-pulse-listener').then(m => m.SystemPulseListener),
  { ssr: false }
);

const ServiceWorkerRegistrar = dynamic(
  () => import('@/components/service-worker-registrar').then(m => m.ServiceWorkerRegistrar),
  { ssr: false }
);

const CallProvider = dynamic(
  () => import('@/components/call-provider').then(m => m.CallProvider),
  { ssr: false }
);

const FloatingButtons = dynamic(
  () => import('@/components/ui/floating-buttons').then(m => m.FloatingButtons),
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
                    router.prefetch('/reels');
                    router.prefetch('/socialize');
                    router.prefetch('/gaming');
                    router.prefetch('/publish');
                    router.prefetch('/messages');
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
