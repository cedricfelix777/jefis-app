'use client';

import React, { useState, useEffect } from 'react';
import dynamic from 'next/dynamic';

const PermissionsFlow = dynamic(() => import('@/components/onboarding/PermissionsFlow').then(m => m.PermissionsFlow), { ssr: false });
const FeatureTour = dynamic(() => import('@/components/onboarding/FeatureTour').then(m => m.FeatureTour), { ssr: false });
const PersonalisationFlow = dynamic(() => import('@/components/onboarding/PersonalisationFlow').then(m => m.PersonalisationFlow), { ssr: false });
const FloatingButtons = dynamic(() => import('@/components/ui/floating-buttons').then(m => m.FloatingButtons), { ssr: false });

/**
 * @fileOverview Strategic System Deferral Node.
 * Hardened to utilize 'requestIdleCallback' for near-zero TBT impact.
 */
export default function DeferredBackgroundServices() {
    const [shouldLoad, setShouldLoad] = useState(false);

    useEffect(() => {
        // Optimized deferral strategy: Wait for browser idle state
        const trigger = () => {
            if (typeof window !== 'undefined' && 'requestIdleCallback' in window) {
                (window as any).requestIdleCallback(() => setShouldLoad(true), { timeout: 2000 });
            } else {
                setTimeout(() => setShouldLoad(true), 1200);
            }
        };

        // Delay initial execution to ensure hydration is complete
        const timer = setTimeout(trigger, 100);
        return () => clearTimeout(timer);
    }, []);

    if (!shouldLoad) return null;

    const skipOnboarding = process.env.NEXT_PUBLIC_SKIP_ONBOARDING === 'true';

    return (
        <>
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
