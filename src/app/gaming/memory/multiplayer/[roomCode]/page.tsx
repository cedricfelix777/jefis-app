import MemoryRoomClient from './MemoryRoomClient';

/**
 * @fileOverview Memory Multiplayer Server Entry.
 * Handles static room coordinate generation.
 * Next.js 15: Removed "use client" to resolve build conflict.
 */

export async function generateStaticParams() {
  return [{ roomCode: 'lobby' }];
}

export default async function Page({ params }: { params: Promise<{ roomCode: string }> }) {
  const { roomCode } = await params;
  return <MemoryRoomClient roomCode={roomCode} />;
}
