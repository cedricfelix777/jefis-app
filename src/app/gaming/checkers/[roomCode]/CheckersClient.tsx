'use client';

import dynamic from 'next/dynamic';
import { Suspense } from 'react';

/**
 * @fileOverview Checkers Client Wrapper.
 * Safely handles dynamic loading with SSR disabled.
 */

const CheckersGame = dynamic(() => import('./CheckersGame'), {
    ssr: false,
});

export function CheckersClient({ params }: { params: { roomCode: string } }) {
    return (
        <Suspense fallback={<div style={{ background: '#000', height: '100vh', width: '100vw' }} />}>
            <CheckersGame params={params} />
        </Suspense>
    );
}
