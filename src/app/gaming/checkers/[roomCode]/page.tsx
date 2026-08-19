'use client';

import { use } from 'react';
import dynamic from 'next/dynamic';
import { GameLoading } from '@/components/game-loading';

/**
 * @fileOverview Checkers Game Room Page.
 * HARDENED: Implements Next.js 15 Async Params Protocol using React.use().
 * Prevents "Internal Node Failure" during dynamic chunk resolution.
 */

const CheckersGame = dynamic(() => import('./CheckersGame'), {
    ssr: false,
    loading: () => <GameLoading title="Synchronizing Arena" />
});

interface PageProps {
    params: Promise<{ roomCode: string }>;
}

export default function Page({ params }: PageProps) {
    // Next.js 15 Protocol: Await params Promise before render in client component
    const resolvedParams = use(params);
    return <CheckersGame params={resolvedParams} />;
}
