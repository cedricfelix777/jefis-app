import React, { Suspense } from 'react';
import { ChatroomClient } from './ChatroomClient';

/**
 * @fileOverview High-Fidelity Chatroom Entry Node.
 * Fixed: Removed "use client" and awaited params for Next.js 15 compliance.
 */

export function generateStaticParams() {
  return [{ roomId: 'lobby' }];
}

export default async function ChatroomPage({ params }: { params: Promise<{ roomId: string }> }) {
  const { roomId } = await params;
  
  return (
    <Suspense fallback={<div className="h-screen flex items-center justify-center bg-zinc-950"><div className="h-8 w-8 animate-spin border-4 border-green-600 border-t-transparent rounded-full" /></div>}>
        <ChatroomClient params={{ roomId }} />
    </Suspense>
  );
}