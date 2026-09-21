import { TicTacToeClient } from './TicTacToeClient';

/**
 * @fileOverview TicTacToe Server Entry.
 */

export async function generateStaticParams() {
  return [{ roomCode: 'lobby' }];
}

export default async function Page({ params }: { params: Promise<{ roomCode: string }> }) {
  const { roomCode } = await params;
  return <TicTacToeClient params={{ roomCode }} />;
}
