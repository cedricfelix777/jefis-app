'use client';

import dynamic from 'next/dynamic';
import { Suspense } from 'react';

/**
 * @fileOverview Swap Puzzle Client Wrapper.
 * Disables SSR to satisfy static export constraints for the Fabric.js engine.
 */

const SwapPuzzleGame = dynamic(() => import('./SwapPuzzleGame'), {
    ssr: false,
});

export function SwapPuzzleClient({ params }: { params: { levelId: string } }) {
    return (
        <Suspense fallback={<div style={{ background: '#000', height: '100vh', width: '100vw' }} />}>
            <SwapPuzzleGame params={params} />
        </Suspense>
    );
}
