'use client';

import { use } from 'react';
import dynamic from 'next/dynamic';
import { GameLoading } from '@/components/game-loading';

/**
 * @fileOverview TicTacToe Game Room Page.
 * Refactored to Client Component to support Next.js 15 dynamic imports with ssr: false.
 */

const TicTacToeGame = dynamic(() => import('./TicTacToeGame'), {
    ssr: false,
    loading: () => <GameLoading title="Establishing Neural Duel" />
});

interface PageProps {
    params: Promise<{ roomCode: string }>;
}

export default function Page({ params }: PageProps) {
    const resolvedParams = use(params);
    return <TicTacToeGame params={resolvedParams} />;
}
