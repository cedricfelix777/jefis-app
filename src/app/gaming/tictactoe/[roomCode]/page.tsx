import { TicTacToeClient } from './TicTacToeClient';

/**
 * @fileOverview TicTacToe Server Entry.
 * Handles static room coordinate generation.
 */

export async function generateStaticParams() {
  return [{ roomCode: 'lobby' }];
}

export default async function Page(props: { params: Promise<{ roomCode: string }> }) {
  const params = await props.params;
  return <TicTacToeClient params={params} />;
}
