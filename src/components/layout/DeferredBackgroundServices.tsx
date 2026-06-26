'use client';

import React, { useState, useEffect } from 'react';
import dynamic from 'next/dynamic';

const PermissionsFlow = dynamic(() => import('@/components/onboarding/PermissionsFlow').then(m => m.PermissionsFlow), { ssr: false });
const FeatureTour = dynamic(() => import('@/components/onboarding/FeatureTour').then(m => m.FeatureTour), { ssr: false });
const PersonalisationFlow = dynamic(() => import('@/components/onboarding/PersonalisationFlow').then(m => m.PersonalisationFlow), { ssr: false });
const FloatingButtons = dynamic(() => import('@/components/ui/floating-buttons').then(m => m.FloatingButtons), { ssr: false });

/**
 * @fileOverview High-Fidelity Deferral Node.
 * Orchestrates background services to mount only after the main UI is interactive.
 * Eliminates Total Blocking Time (TBT) during ecosystem synchronization.
 */
export default function DeferredBackgroundServices() {
    const [shouldLoad, setShouldLoad] = useState(false);

    useEffect(() => {
        // Wait for main thread to settle (1.5s delay for low-spec mobile nodes)
        const timer = setTimeout(() => {
            setShouldLoad(true);
        }, 1500);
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
