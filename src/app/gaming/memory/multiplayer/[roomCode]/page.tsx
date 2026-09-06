import MultiplayerRoomClient from './MemoryRoomClient';

/**
 * @fileOverview High-Fidelity Memory Multiplayer Entry Node.
 * Strictly configured for Server-Side static coordinate generation.
 * Optimized for Next.js 15 Async Params Protocol.
 * Satisfies Capacitor Static Export requirements.
 */

// 1. Establish static build coordinates for dynamic rooms
export async function generateStaticParams() {
  // Mobile Deployment: Define fallback coordinate for build-time shell
  // Included 'lobby' and the seeded blueprint code if applicable
  return [{ roomCode: 'lobby' }];
}

export default async function Page({ params }: { params: Promise<{ roomCode: string }> }) {
  // 2. Next.js 15: Await dynamic parameters in the server node
  const { roomCode } = await params;
  
  // 3. Handshake to the high-velocity client gaming engine
  return <MultiplayerRoomClient roomCode={roomCode} />;
}