import MemoryRoomClient from './MemoryRoomClient';

/**
 * @fileOverview High-Fidelity Memory Multiplayer Entry Node.
 * Strictly configured for Next.js 15 Server-Side parameter resolution.
 * Separates client logic into MemoryRoomClient.tsx to satisfy build constraints.
 * NOTE: generateStaticParams removed to allow purely runtime parameter resolution in this node.
 */

export default async function Page({ params }: { params: Promise<{ roomCode: string }> }) {
    // Next.js 15 Protocol: Await params Promise in the Server Component
    const { roomCode } = await params;
    
    // Pass coordinate to the client-side gaming engine
    return <MemoryRoomClient roomCode={roomCode} />;
}
