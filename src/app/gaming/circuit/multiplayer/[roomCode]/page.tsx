import MultiplayerRoomClient from './MultiplayerRoomClient';

/**
 * @fileOverview Circuit Multiplayer Server Entry.
 * Handles static room coordinate generation for zero-latency hydration.
 */

export const dynamic = 'force-static';
export const dynamicParams = false;

export async function generateStaticParams() {
  return [
    { roomCode: 'lobby' },
    { roomCode: 'default' },
    { roomCode: 'arena-1' }
  ];
}

export default async function Page({ params }: { params: Promise<{ roomCode: string }> }) {
  const { roomCode } = await params;
  return <MultiplayerRoomClient roomCode={roomCode} />;
}
