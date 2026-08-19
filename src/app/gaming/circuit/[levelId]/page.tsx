'use client';

import { use } from 'react';
import dynamic from 'next/dynamic';
import { GameLoading } from '@/components/game-loading';

/**
 * @fileOverview Circuit Game Room Page.
 * Refactored to Client Component to support Next.js 15 dynamic imports with ssr: false.
 * UNWRAPPING: Uses React.use() to resolve async params.
 */

const CircuitGame = dynamic(() => import('./CircuitGame'), {
    ssr: false,
    loading: () => <GameLoading title="Restoring Neural Terminals" />
});

interface PageProps {
    params: Promise<{ levelId: string }>;
}

export default function Page({ params }: PageProps) {
    // Await params promise
    const resolvedParams = use(params);
    return <CircuitGame params={resolvedParams} />;
}
