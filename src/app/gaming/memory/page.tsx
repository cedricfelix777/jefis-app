import dynamic from 'next/dynamic';
import { GameLoading } from '@/components/game-loading';

/**
 * @fileOverview Recall Race Wrapper.
 * Disables SSR to satisfy static export requirements for complex game state.
 */

const MemoryGame = dynamic(() => import('./MemoryGame'), {
    ssr: false,
    loading: () => <GameLoading title="Tuning Pattern Grid" />
});

export default function Page() {
    return <MemoryGame />;
}
