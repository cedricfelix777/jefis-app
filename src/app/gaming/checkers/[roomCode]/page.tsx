'use client';

import { use } from 'react';
import dynamic from 'next/dynamic';
import { GameLoading } from '@/components/game-loading';

/**
 * @fileOverview Checkers Game Room Page.
 * Refactored to Client Component to support Next.js 15 dynamic imports with ssr: false.
 */

const CheckersGame = dynamic(() => import('./CheckersGame'), {
    ssr: false,
    loading: () => <GameLoading title="Synchronizing Arena" />
});

interface PageProps {
    params: Promise<{ roomCode: string }>;
}

export default function Page({ params }: PageProps) {
    const resolvedParams = use(params);
    return <CheckersGame params={resolvedParams} />;
}
