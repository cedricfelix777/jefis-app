'use client';

import React, { useState, useEffect } from 'react';
import dynamic from 'next/dynamic';
import { useRouter } from 'next/navigation';

const InteractionListener = dynamic(() => import('@/components/interaction-listener').then(m => m.InteractionListener), { ssr: false });
const ServiceWorkerRegistrar = dynamic(() => import('@/components/service-worker-registrar').then(m => m.ServiceWorkerRegistrar), { ssr: false });
const CallProvider = dynamic(() => import('@/components/call-provider').then(m => m.CallProvider), { ssr: false });
const FloatingButtons = dynamic(() => import('@/components/ui/floating-buttons').then(m => m.FloatingButtons), { ssr: false });

/**
 * @fileOverview Strategic System Deferral Node.
 * Hardened to utilize 'requestIdleCallback' to ensure initial hydration is 100% focused on UI.
 * Now includes Idle Prefetch Protocol for heavy navigation segments.
 */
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
                    router.prefetch('/reels');
                    router.prefetch('/socialize');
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
