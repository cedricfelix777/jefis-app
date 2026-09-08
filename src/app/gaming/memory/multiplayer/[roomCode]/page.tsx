import MemoryRoomClient from './MemoryRoomClient';

/**
 * @fileOverview Memory Multiplayer Server Entry.
 * Handles static room coordinate generation for static export.
 * Next.js 15: Strictly awaits params Promise.
 */

export function generateStaticParams() {
  // Define fallback coordinate for static pre-rendering
  return [{ roomCode: 'default' }];
}

export default async function Page(props: { params: Promise<{ roomCode: string }> }) {
  const { roomCode } = await props.params;
  
  return <MemoryRoomClient roomCode={roomCode} />;
}
