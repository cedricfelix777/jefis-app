import MultiplayerRoomClient from './MultiplayerRoomClient';

/**
 * @fileOverview Circuit Multiplayer Server Entry.
 * Handles static room coordinate generation.
 */

export async function generateStaticParams() {
  return [{ roomCode: 'lobby' }];
}

export default async function Page({ params }: { params: Promise<{ roomCode: string }> }) {
  const { roomCode } = await params;
  return <MultiplayerRoomClient roomCode={roomCode} />;
}
