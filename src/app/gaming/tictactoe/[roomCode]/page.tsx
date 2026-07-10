import dynamic from 'next/dynamic';
import { Suspense } from 'react';

/**
 * @fileOverview TicTacToe Wrapper.
 * Optimized with dynamic imports and Suspense fallbacks for instant paint.
 */

const TicTacToeGame = dynamic(() => import('./TicTacToeGame'), {
    ssr: false,
});

export async function generateStaticParams() {
    return [{ roomCode: 'lobby' }];
}

export default async function Page(props: { params: Promise<{ roomCode: string }> }) {
    const params = await props.params;
    return (
        <Suspense fallback={<div style={{ background: '#000', height: '100vh', width: '100vw' }} />}>
            <TicTacToeGame params={params} />
        </Suspense>
    );
}
