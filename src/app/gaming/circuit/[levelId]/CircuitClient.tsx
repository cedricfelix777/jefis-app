'use client';

import dynamic from 'next/dynamic';
import { Suspense } from 'react';

/**
 * @fileOverview Circuit Client Wrapper.
 * Disables SSR to ensure browser-only APIs don't trigger build errors.
 */

const CircuitGame = dynamic(() => import('./CircuitGame'), {
    ssr: false,
});

export function CircuitClient({ params }: { params: { levelId: string } }) {
    return (
        <Suspense fallback={<div style={{ background: '#000', height: '100vh', width: '100vw' }} />}>
            <CircuitGame params={params} />
        </Suspense>
    );
}
