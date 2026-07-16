'use client';

import dynamic from 'next/dynamic';
import { Suspense } from 'react';

/**
 * @fileOverview Last Card Client Wrapper.
 * Optimized for high-speed mobile hydration with SSR disabled.
 */

const LastCardGame = dynamic(() => import('./LastCardGame'), {
    ssr: false,
});

export function LastCardClient({ params }: { params: { roomCode: string } }) {
    return (
        <Suspense fallback={<div style={{ background: '#000', height: '100vh', width: '100vw' }} />}>
            <LastCardGame params={params} />
        </Suspense>
    );
}
