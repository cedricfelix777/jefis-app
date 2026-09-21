import { LastCardClient } from './LastCardClient';

/**
 * @fileOverview Last Card Server Entry.
 */

export async function generateStaticParams() {
  return [
    { roomCode: 'solo' },
    { roomCode: 'lobby' }
  ];
}

export default async function Page({ params }: { params: Promise<{ roomCode: string }> }) {
  const { roomCode } = await params;
  return <LastCardClient params={{ roomCode }} />;
}
