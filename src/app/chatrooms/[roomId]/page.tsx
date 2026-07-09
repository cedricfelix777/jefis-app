import React from 'react';
    import { ChatroomClient } from './ChatroomClient';
    
    /**
     * @fileOverview High-Fidelity Chatroom Entry Node.
     * Separates build-time static generation from client-side real-time hydration.
     */
    
    export function generateStaticParams() {
      // Mobile Deployment Protocol: Define fallback coordinate
      return [{ roomId: 'lobby' }];
    }
    
    export default async function ChatroomPage({ params }: { params: Promise<{ roomId: string }> }) {
      const resolvedParams = await params;
      return <ChatroomClient params={resolvedParams} />;
    }
    