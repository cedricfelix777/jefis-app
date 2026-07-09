import dynamic from 'next/dynamic';
import { GameLoading } from '@/components/game-loading';

/**
 * @fileOverview TicTacToe Wrapper.
 * Optimized with Next.js dynamic imports to resolve browser object conflicts during static export.
 */

const TicTacToeGame = dynamic(() => import('./TicTacToeGame'), {
    ssr: false,
    loading: () => <GameLoading title="Establishing Neural Duel" />
});

export async function generateStaticParams() {
    return [{ roomCode: 'lobby' }];
}

export default async function Page(props: { params: Promise<{ roomCode: string }> }) {
    const params = await props.params;
    return <TicTacToeGame params={params} />;
}
