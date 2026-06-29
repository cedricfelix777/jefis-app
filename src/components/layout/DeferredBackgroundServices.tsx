'use client';

import React, { useState, useEffect } from 'react';
import dynamic from 'next/dynamic';

const PermissionsFlow = dynamic(() => import('@/components/onboarding/PermissionsFlow').then(m => m.PermissionsFlow), { ssr: false });
const FeatureTour = dynamic(() => import('@/components/onboarding/FeatureTour').then(m => m.FeatureTour), { ssr: false });
const PersonalisationFlow = dynamic(() => import('@/components/onboarding/PersonalisationFlow').then(m => m.PersonalisationFlow), { ssr: false });
const FloatingButtons = dynamic(() => import('@/components/ui/floating-buttons').then(m => m.FloatingButtons), { ssr: false });
const InteractionListener = dynamic(() => import('@/components/interaction-listener').then(m => m.InteractionListener), { ssr: false });
const ServiceWorkerRegistrar = dynamic(() => import('@/components/service-worker-registrar').then(m => m.ServiceWorkerRegistrar), { ssr: false });
const CallProvider = dynamic(() => import('@/components/call-provider').then(m => m.CallProvider), { ssr: false });
const LoginAlert = dynamic(() => import('@/components/login-alert').then(m => m.LoginAlert), { ssr: false });

/**
 * @fileOverview Strategic System Deferral Node.
 * Hardened to utilize 'requestIdleCallback' for near-zero TBT impact.
 * Consolidates all background noise into a single sequence.
 */
export default function DeferredBackgroundServices() {
    const [shouldLoad, setShouldLoad] = useState(false);

    useEffect(() => {
        // Optimized deferral strategy: Wait for browser idle state
        const trigger = () => {
            if (typeof window !== 'undefined' && 'requestIdleCallback' in window) {
                (window as any).requestIdleCallback(() => setShouldLoad(true), { timeout: 3000 });
            } else {
                setTimeout(() => setShouldLoad(true), 2000);
            }
        };

        // Delay execution until after hydration is stable
        const timer = setTimeout(trigger, 500);
        return () => clearTimeout(timer);
    }, []);

    if (!shouldLoad) return null;

    const skipOnboarding = process.env.NEXT_PUBLIC_SKIP_ONBOARDING === 'true';

    return (
        <>
            <InteractionListener />
            <ServiceWorkerRegistrar />
            <CallProvider />
            <LoginAlert />
            {!skipOnboarding && (
                <>
                    <PermissionsFlow />
                    <FeatureTour />
                    <PersonalisationFlow />
                </>
            )}
            <FloatingButtons />
        </>
    );
}
