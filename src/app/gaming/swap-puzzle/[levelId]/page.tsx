'use client';

import { use } from 'react';
import dynamic from 'next/dynamic';
import { GameLoading } from '@/components/game-loading';

/**
 * @fileOverview Swap Puzzle Game Room Page.
 * Refactored to Client Component to support Next.js 15 dynamic imports with ssr: false.
 */

const SwapPuzzleGame = dynamic(() => import('./SwapPuzzleGame'), {
    ssr: false,
    loading: () => <GameLoading title="Tuning Pattern Grid" />
});

interface PageProps {
    params: Promise<{ levelId: string }>;
}

export default function Page({ params }: PageProps) {
    const resolvedParams = use(params);
    return <SwapPuzzleGame params={resolvedParams} />;
}
