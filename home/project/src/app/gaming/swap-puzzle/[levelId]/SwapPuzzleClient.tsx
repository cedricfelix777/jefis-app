'use client';

import dynamic from 'next/dynamic';
import { Suspense } from 'react';
import { GameLoading } from '@/components/game-loading';
import { createResilientLoader } from '@/lib/safe-dynamic';

/**
 * @fileOverview Swap Puzzle Client Wrapper.
 * Disables SSR to satisfy static export constraints and includes resilient backoff.
 */

const SwapPuzzleGame = dynamic(
  createResilientLoader(() => import('./SwapPuzzleGame')), 
  {
    ssr: false,
    loading: () => <GameLoading title="Tuning Pattern Grid" />
  }
);

export function SwapPuzzleClient({ params }: { params: { levelId: string } }) {
    return (
        <Suspense fallback={<GameLoading title="Tuning Pattern Grid" />}>
            <SwapPuzzleGame params={params} />
        </Suspense>
    );
}
