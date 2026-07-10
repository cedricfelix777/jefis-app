import dynamic from 'next/dynamic';
import { Suspense } from 'react';

/**
 * @fileOverview Swap Puzzle Wrapper.
 * Optimized for static mobile builds by isolating the Fabric.js engine.
 */

const SwapPuzzleGame = dynamic(() => import('./SwapPuzzleGame'), {
    ssr: false,
});

export async function generateStaticParams() {
    return [{ levelId: '1' }];
}

export default async function Page(props: { params: Promise<{ levelId: string }> }) {
    const params = await props.params;
    return (
        <Suspense fallback={<div style={{ background: '#000', height: '100vh', width: '100vw' }} />}>
            <SwapPuzzleGame params={params} />
        </Suspense>
    );
}
