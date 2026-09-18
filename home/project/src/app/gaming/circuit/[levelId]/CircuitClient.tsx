'use client';

import dynamic from 'next/dynamic';
import { Suspense } from 'react';
import { GameLoading } from '@/components/game-loading';
import { createResilientLoader } from '@/lib/safe-dynamic';

/**
 * @fileOverview Circuit Client Wrapper.
 * Disables SSR to ensure browser-only APIs don't trigger build errors.
 * Hardened with resilient chunk loading.
 */

const CircuitGame = dynamic(
  createResilientLoader(() => import('./CircuitGame')), 
  {
    ssr: false,
    loading: () => <GameLoading title="Restoring Neural Terminals" />
  }
);

export function CircuitClient({ params }: { params: { levelId: string } }) {
    return (
        <Suspense fallback={<GameLoading title="Restoring Neural Terminals" />}>
            <CircuitGame params={params} />
        </Suspense>
    );
}
