import React, { Suspense } from 'react';
import { ChatroomClient } from './ChatroomClient';

/**
 * @fileOverview High-Fidelity Chatroom Entry Node.
 * NEXT.JS 15 PROTOCOL: Static pre-rendering coordinator for ecosystem topics.
 */

export const dynamic = 'force-static';
export const dynamicParams = false;

export async function generateStaticParams() {
  // Mobile Deployment Blueprint: Define stable discussion coordinates
  return [
    { roomId: 'lobby' },
    { roomId: 'politics-node' },
    { roomId: 'tech-pulse' },
    { roomId: 'market-talk' }
  ];
}

export default async function ChatroomPage({ params }: { params: Promise<{ roomId: string }> }) {
  const { roomId } = await params;
  
  return (
    <Suspense fallback={
        <div className="h-screen flex items-center justify-center bg-zinc-950">
            <div className="h-8 w-8 animate-spin border-4 border-green-600 border-t-transparent rounded-full" />
        </div>
    }>
        <ChatroomClient params={{ roomId }} />
    </Suspense>
  );
}
