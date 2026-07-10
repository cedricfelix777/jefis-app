import dynamic from 'next/dynamic';
import { Suspense } from 'react';

/**
 * @fileOverview Last Card Wrapper.
 * Optimized for instant mobile hydration using a strict Suspense boundary.
 */

const LastCardGame = dynamic(() => import('./LastCardGame'), {
    ssr: false,
});

export async function generateStaticParams() {
    return [{ roomCode: 'solo' }];
}

export default async function Page(props: { params: Promise<{ roomCode: string }> }) {
    const params = await props.params;
    return (
        <Suspense fallback={<div style={{ background: '#000', height: '100vh', width: '100vw' }} />}>
            <LastCardGame params={params} />
        </Suspense>
    );
}
