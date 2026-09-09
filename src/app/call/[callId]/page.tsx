import React, { Suspense } from 'react';
import { CallView } from '@/components/call-view';

/**
 * @fileOverview P2P Calling Node (Server Entry).
 * Fixed: Removed "use client" to allow generateStaticParams in static export.
 */

export async function generateStaticParams() {
    return [{ callId: 'lobby' }];
}

export default async function CallPage({ params }: { params: Promise<{ callId: string }> }) {
    const { callId } = await params;
    
    return (
        <Suspense fallback={<div className="h-screen bg-black flex items-center justify-center text-white/20 text-xs font-black uppercase tracking-widest">Initializing Transmission...</div>}>
            <CallView callId={callId} />
        </Suspense>
    );
}