import dynamic from 'next/dynamic';
import { GameLoading } from '@/components/game-loading';

/**
 * @fileOverview Swap Puzzle Wrapper.
 * Optimized for static mobile builds by disabling SSR for the Fabric.js engine.
 */

const SwapPuzzleGame = dynamic(() => import('./SwapPuzzleGame'), {
    ssr: false,
    loading: () => <GameLoading title="Tuning Pattern Grid" />
});

export async function generateStaticParams() {
    return [{ levelId: '1' }];
}

export default async function Page(props: { params: Promise<{ levelId: string }> }) {
    const params = await props.params;
    return <SwapPuzzleGame params={params} />;
}
