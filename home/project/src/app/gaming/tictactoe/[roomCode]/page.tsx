import { TicTacToeClient } from './TicTacToeClient';

/**
 * @fileOverview TicTacToe Server Entry.
 * Establishes static parameters for the multiplayer arena.
 */

export async function generateStaticParams() {
    return [{ roomCode: 'lobby' }];
}

export default async function Page(props: { params: Promise<{ roomCode: string }> }) {
    const params = await props.params;
    return <TicTacToeClient params={params} />;
}
