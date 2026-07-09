import dynamic from 'next/dynamic';
import { GameLoading } from '@/components/game-loading';

/**
 * @fileOverview Checkers Wrapper.
 * Defer Engine initialization to client-side to prevent SSR window errors.
 */

const CheckersGame = dynamic(() => import('./CheckersGame'), {
    ssr: false,
    loading: () => <GameLoading title="Synchronizing Arena" />
});

export async function generateStaticParams() {
    return [{ roomCode: 'solo' }];
}

export default async function Page(props: { params: Promise<{ roomCode: string }> }) {
    const params = await props.params;
    return <CheckersGame params={params} />;
}
