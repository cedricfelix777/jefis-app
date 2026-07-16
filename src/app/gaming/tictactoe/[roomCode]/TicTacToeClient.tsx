'use client';

import dynamic from 'next/dynamic';
import { Suspense } from 'react';
import { GameLoading } from '@/components/game-loading';

/**
 * @fileOverview TicTacToe Client Wrapper.
 * Safely handles neural duel synchronization with SSR disabled.
 */

const TicTacToeGame = dynamic(() => import('./TicTacToeGame'), {
    ssr: false,
    loading: () => <GameLoading title="Establishing Neural Duel" />
});

export function TicTacToeClient({ params }: { params: { roomCode: string } }) {
    return (
        <Suspense fallback={<GameLoading title="Establishing Neural Duel" />}>
            <TicTacToeGame params={params} />
        </Suspense>
    );
}
