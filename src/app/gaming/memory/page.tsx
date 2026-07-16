'use client';

import dynamic from 'next/dynamic';
import { Suspense } from 'react';

/**
 * @fileOverview Recall Race Wrapper.
 * Marked as Client Component to allow dynamic loading with SSR disabled.
 */

const MemoryGame = dynamic(() => import('./MemoryGame'), {
    ssr: false,
});

export default function Page() {
    return (
        <Suspense fallback={<div style={{ background: '#000', height: '100vh', width: '100vw' }} />}>
            <MemoryGame />
        </Suspense>
    );
}
