import { LastCardClient } from './LastCardClient';

/**
 * @fileOverview Last Card Server Entry.
 * Handles static parameter generation for the gaming arena.
 * Optimized for Next.js 15 Static Export.
 */

export async function generateStaticParams() {
  return [
    { roomCode: 'solo' },
    { roomCode: 'lobby' }
  ];
}

export default async function Page(props: { params: Promise<{ roomCode: string }> }) {
  const params = await props.params;
  return <LastCardClient params={params} />;
}
