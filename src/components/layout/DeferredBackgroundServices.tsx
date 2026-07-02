'use client';

import React, { useState, useEffect } from 'react';
import dynamic from 'next/dynamic';

const InteractionListener = dynamic(() => import('@/components/interaction-listener').then(m => m.InteractionListener), { ssr: false });
const ServiceWorkerRegistrar = dynamic(() => import('@/components/service-worker-registrar').then(m => m.ServiceWorkerRegistrar), { ssr: false });
const CallProvider = dynamic(() => import('@/components/call-provider').then(m => m.CallProvider), { ssr: false });
const FloatingButtons = dynamic(() => import('@/components/ui/floating-buttons').then(m => m.FloatingButtons), { ssr: false });

/**
 * @fileOverview Strategic System Deferral Node.
 * Hardened to utilize 'requestIdleCallback' for near-zero TBT impact.
 * Ensures initial hydration is strictly focused on the UI shell.
 */
export default function DeferredBackgroundServices() {
    const [shouldLoad, setShouldLoad] = useState(false);

    useEffect(() => {
        const trigger = () => {
            if (typeof window !== 'undefined' && 'requestIdleCallback' in window) {
                // Secondary Pulse: Load non-critical nodes only when main thread is idle
                (window as any).requestIdleCallback(() => setShouldLoad(true), { timeout: 4000 });
            } else {
                // Fallback for browsers without requestIdleCallback logic
                setTimeout(() => setShouldLoad(true), 2000);
            }
        };

        // Delay background execution until initial paint node is verified stable
        const timer = setTimeout(trigger, 1200);
        return () => clearTimeout(timer);
    }, []);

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
