import MemoryRoomClient from './MemoryRoomClient';

/**
 * @fileOverview Memory Multiplayer Server Entry.
 * Handles static room coordinate generation for static export.
 * Next.js 15: Strictly awaits params Promise.
 */

export function generateStaticParams() {
  // Define build-time coordinates for the static export bundle
  return [
    { roomCode: 'default' },
    { roomCode: 'lobby' }
  ];
}

interface PageProps {
    params: Promise<{ roomCode: string }>;
}

export default async function Page(props: PageProps) {
  // Next.js 15 Protocol: Await the params Promise to ensure stable coordinate resolution
  const { roomCode } = await props.params;
  
  return <MemoryRoomClient roomCode={roomCode} />;
}
