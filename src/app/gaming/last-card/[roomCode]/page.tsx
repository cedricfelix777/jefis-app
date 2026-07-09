import dynamic from 'next/dynamic';
import { GameLoading } from '@/components/game-loading';

/**
 * @fileOverview Last Card Wrapper.
 * Disables SSR to satisfy static export constraints for browser APIs.
 */

const LastCardGame = dynamic(() => import('./LastCardGame'), {
    ssr: false,
    loading: () => <GameLoading title="Syncing Multi-Seat Table" />
});

export async function generateStaticParams() {
    return [{ roomCode: 'solo' }];
}

export default async function Page(props: { params: Promise<{ roomCode: string }> }) {
    const params = await props.params;
    return <LastCardGame params={params} />;
}
