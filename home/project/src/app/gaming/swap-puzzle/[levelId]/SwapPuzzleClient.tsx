'use client';

import dynamic from 'next/dynamic';
import { Suspense } from 'react';
import { GameLoading } from '@/components/game-loading';

/**
 * @fileOverview Swap Puzzle Client Wrapper.
 * Disables SSR to satisfy static export constraints for the Fabric.js engine.
 */

const SwapPuzzleGame = dynamic(() => import('./SwapPuzzleGame'), {
    ssr: false,
    loading: () => <GameLoading title="Tuning Pattern Grid" />
});

export function SwapPuzzleClient({ params }: { params: { levelId: string } }) {
    return (
        <Suspense fallback={<GameLoading title="Tuning Pattern Grid" />}>
            <SwapPuzzleGame params={params} />
        </Suspense>
    );
}
