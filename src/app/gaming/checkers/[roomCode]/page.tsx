import { CheckersClient } from './CheckersClient';

/**
 * @fileOverview Checkers Server Entry.
 */

export async function generateStaticParams() {
  return [
    { roomCode: 'solo' },
    { roomCode: 'lobby' }
  ];
}

export default async function Page({ params }: { params: Promise<{ roomCode: string }> }) {
  const { roomCode } = await params;
  return <CheckersClient params={{ roomCode }} />;
}
