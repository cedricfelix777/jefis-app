'use client';

import { use } from 'react';
import dynamic from 'next/dynamic';
import { GameLoading } from '@/components/game-loading';

/**
 * @fileOverview Last Card Game Room Page.
 * Refactored to Client Component to support Next.js 15 dynamic imports with ssr: false.
 */

const LastCardGame = dynamic(() => import('./LastCardGame'), {
    ssr: false,
    loading: () => <GameLoading title="Syncing Multi-Seat Table" />
});

interface PageProps {
    params: Promise<{ roomCode: string }>;
}

export default function Page({ params }: PageProps) {
    const resolvedParams = use(params);
    return <LastCardGame params={resolvedParams} />;
}
