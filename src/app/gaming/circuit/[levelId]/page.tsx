import dynamic from 'next/dynamic';
import { Suspense } from 'react';

/**
 * @fileOverview Circuit Wrapper.
 * Defer Engine initialization to client-side to prevent SSR window errors.
 */

const CircuitGame = dynamic(() => import('./CircuitGame'), {
    ssr: false,
});

export async function generateStaticParams() {
    return [{ levelId: '1' }];
}

export default async function Page(props: { params: Promise<{ levelId: string }> }) {
    const params = await props.params;
    return (
        <Suspense fallback={<div style={{ background: '#000', height: '100vh', width: '100vw' }} />}>
            <CircuitGame params={params} />
        </Suspense>
    );
}
