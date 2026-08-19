import React, { Suspense } from 'react';
import { ChatroomClient } from './ChatroomClient';

/**
 * @fileOverview High-Fidelity Chatroom Entry Node.
 * Strictly compliant with Next.js 15 asynchronous routing architecture.
 */

export function generateStaticParams() {
  return [{ roomId: 'lobby' }];
}

interface PageProps {
    params: Promise<{ roomId: string }>;
}

export default async function ChatroomPage({ params }: PageProps) {
  // Next.js 15 Enforced: Explicitly await the params Promise to ensure stable coordinate resolution.
  const { roomId } = await params;
  
  return (
    <Suspense fallback={<div className="h-screen flex items-center justify-center bg-zinc-950"><div className="h-8 w-8 animate-spin border-4 border-green-600 border-t-transparent rounded-full" /></div>}>
        <ChatroomClient params={{ roomId }} />
    </Suspense>
  );
}
