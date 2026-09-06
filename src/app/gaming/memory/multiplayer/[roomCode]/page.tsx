import React from 'react';
import MemoryRoomClient from './MemoryRoomClient';

/**
 * @fileOverview High-Fidelity Memory Multiplayer Entry Node.
 * Strictly configured for Server-Side static coordinate generation.
 * Optimized for Next.js 15 Async Params Protocol.
 */

export async function generateStaticParams() {
  // Static Build Coordinate for the lobby shell
  return [{ roomCode: 'lobby' }];
}

interface PageProps {
  params: Promise<{ roomCode: string }>;
}

export default async function Page({ params }: PageProps) {
  // Await async parameters to satisfy Next.js 15 requirements
  const { roomCode } = await params;
  
  return <MemoryRoomClient roomCode={roomCode} />;
}
