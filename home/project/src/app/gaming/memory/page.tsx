'use client';

import dynamic from 'next/dynamic';
import { Suspense } from 'react';
import { GameLoading } from '@/components/game-loading';
import { createResilientLoader } from '@/lib/safe-dynamic';

/**
 * @fileOverview Recall Race Wrapper.
 * Marked as Client Component to allow dynamic loading with SSR disabled.
 * Standardized with high-fidelity loading node and resilient loader.
 */

const MemoryGame = dynamic(
    createResilientLoader(() => import('./MemoryGame')), 
    {
        ssr: false,
        loading: () => <GameLoading title="Tuning Pattern Grid" />
    }
);

export default function Page() {
    return (
        <Suspense fallback={<GameLoading title="Tuning Pattern Grid" />}>
            <MemoryGame />
        </Suspense>
    );
}
