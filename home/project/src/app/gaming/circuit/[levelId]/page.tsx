import dynamic from 'next/dynamic';
import { GameLoading } from '@/components/game-loading';

/**
 * @fileOverview Circuit Wrapper.
 * Disables SSR to ensure browser-only audio and coordinate APIs don't trigger build errors.
 */

const CircuitGame = dynamic(() => import('./CircuitGame'), {
    ssr: false,
    loading: () => <GameLoading title="Restoring Neural Terminals" />
});

export async function generateStaticParams() {
    return [{ levelId: '1' }];
}

export default async function Page(props: { params: Promise<{ levelId: string }> }) {
    const params = await props.params;
    return <CircuitGame params={params} />;
}
