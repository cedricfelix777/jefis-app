'use client';

import dynamic from 'next/dynamic';
import { Suspense } from 'react';
import { GameLoading } from '@/components/game-loading';
import { createResilientLoader } from '@/lib/safe-dynamic';

/**
 * @fileOverview Checkers Client Wrapper.
 * Safely handles dynamic loading with SSR disabled and resilient retries.
 */

const CheckersGame = dynamic(
  createResilientLoader(() => import('./CheckersGame')), 
  {
    ssr: false,
    loading: () => <GameLoading title="Synchronizing Arena" />
  }
);

export function CheckersClient({ params }: { params: { roomCode: string } }) {
    return (
        <Suspense fallback={<GameLoading title="Synchronizing Arena" />}>
            <CheckersGame params={params} />
        </Suspense>
    );
}
