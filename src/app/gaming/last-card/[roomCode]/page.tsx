import { LastCardClient } from './LastCardClient';

/**
 * @fileOverview Last Card Server Entry.
 * Handles static parameter generation for the gaming arena.
 */

export async function generateStaticParams() {
  return [
    { roomCode: 'solo' },
    { roomCode: 'lobby' }
  ];
}

export default async function Page({ params }: { params: Promise<{ roomCode: string }> }) {
  const resolvedParams = await params;
  return <LastCardClient params={resolvedParams} />;
}