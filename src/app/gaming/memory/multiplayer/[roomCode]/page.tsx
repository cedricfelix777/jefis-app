
import MemoryRoomClient from './MemoryRoomClient';

/**
 * @fileOverview High-Fidelity Memory Multiplayer Entry Node.
 * Strictly configured for Next.js 15 Server-Side static coordinate generation.
 * Separates client logic into MemoryRoomClient.tsx to satisfy build constraints.
 */

export async function generateStaticParams() {
    // Mobile Deployment Protocol: Define fallback coordinate
    return [{ roomCode: 'lobby' }];
}

export default async function Page({ params }: { params: Promise<{ roomCode: string }> }) {
    // Next.js 15 Protocol: Await params Promise in the Server Component
    const { roomCode } = await params;
    
    // Pass coordinate to the client-side gaming engine
    return <MemoryRoomClient roomCode={roomCode} />;
}
