import { CheckersClient } from './CheckersClient';

/**
 * @fileOverview Checkers Server Entry.
 * Handles static parameter generation for the gaming arena.
 * Next.js 15: Removed "use client" to allow generateStaticParams with static export.
 */

export async function generateStaticParams() {
  // Define build-time coordinates for static export
  return [
    { roomCode: 'solo' },
    { roomCode: 'lobby' }
  ];
}

export default async function Page(props: { params: Promise<{ roomCode: string }> }) {
  const params = await props.params;
  return <CheckersClient params={params} />;
}
