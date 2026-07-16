'use client';

import dynamic from 'next/dynamic';
import { Suspense } from 'react';

/**
 * @fileOverview TicTacToe Client Wrapper.
 * Safely handles neural duel synchronization with SSR disabled.
 */

const TicTacToeGame = dynamic(() => import('./TicTacToeGame'), {
    ssr: false,
});

export function TicTacToeClient({ params }: { params: { roomCode: string } }) {
    return (
        <Suspense fallback={<div style={{ background: '#000', height: '100vh', width: '100vw' }} />}>
            <TicTacToeGame params={params} />
        </Suspense>
    );
}
