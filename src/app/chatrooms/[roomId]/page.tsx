import React from 'react';
import { ChatroomClient } from './ChatroomClient';

/**
 * @fileOverview High-Fidelity Chatroom Entry Node.
 * Strictly compliant with Next.js 15 asynchronous routing architecture.
 */

export function generateStaticParams() {
  // Mobile Deployment Protocol: Define fallback coordinate
  return [{ roomId: 'lobby' }];
}

export default async function ChatroomPage({ params }: { params: Promise<{ roomId: string }> }) {
  // Explicitly await the params Promise to ensure stable coordinate resolution
  // and prevent "Internal Node Failure" during rapid room transitions.
  const resolvedParams = await params;
  return <ChatroomClient params={resolvedParams} />;
}
