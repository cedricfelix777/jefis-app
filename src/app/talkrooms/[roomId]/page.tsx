import React, { Suspense } from 'react';
import { TalkRoomClient } from './TalkRoomClient';

/**
 * @fileOverview LiveKit Audio Room Entry Point (Server).
 * Fixed: Separated into Server Page and Client logic to resolve build conflict.
 */

export async function generateStaticParams() {
    return [{ roomId: 'lobby' }];
}

export default async function TalkRoomPage({ params }: { params: Promise<{ roomId: string }> }) {
    const { roomId } = await params;

    return (
        <Suspense fallback={<div className="h-screen bg-zinc-950 flex items-center justify-center"><div className="h-8 w-8 animate-spin border-4 border-primary border-t-transparent rounded-full" /></div>}>
            <TalkRoomClient roomId={roomId} />
        </Suspense>
    );
}