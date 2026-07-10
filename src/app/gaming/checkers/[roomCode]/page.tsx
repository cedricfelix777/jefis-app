import dynamic from 'next/dynamic';
import { Suspense } from 'react';

/**
 * @fileOverview Checkers Wrapper.
 * Optimized with SSR: false to prevent browser API conflicts and UI freezing.
 */

const CheckersGame = dynamic(() => import('./CheckersGame'), {
    ssr: false,
});

export async function generateStaticParams() {
    return [{ roomCode: 'solo' }];
}

export default async function Page(props: { params: Promise<{ roomCode: string }> }) {
    const params = await props.params;
    return (
        <Suspense fallback={<div style={{ background: '#000', height: '100vh', width: '100vw' }} />}>
            <CheckersGame params={params} />
        </Suspense>
    );
}
