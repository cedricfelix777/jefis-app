'use client';

import dynamic from 'next/dynamic';
import { Suspense } from 'react';
import { GameLoading } from '@/components/game-loading';

/**
 * @fileOverview Last Card Client Wrapper.
 * Optimized for high-speed mobile hydration with SSR disabled.
 */

const LastCardGame = dynamic(() => import('./LastCardGame'), {
    ssr: false,
    loading: () => <GameLoading title="Syncing Multi-Seat Table" />
});

export function LastCardClient({ params }: { params: { roomCode: string } }) {
    return (
        <Suspense fallback={<GameLoading title="Syncing Multi-Seat Table" />}>
            <LastCardGame params={params} />
        </Suspense>
    );
}
