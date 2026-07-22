'use client';

import React, { use } from 'react';
import { CallView } from '@/components/call-view';

/**
 * @fileOverview P2P Calling Node.
 * Upgraded to Next.js 15 async routing using React.use(params).
 */

interface CallPageProps {
    params: Promise<{ callId: string }>;
}

export default function CallPage({ params }: CallPageProps) {
    // Next.js 15 Protocol: Unwrap params Promise in a client component
    const { callId } = use(params);
    return <CallView callId={callId} />;
}
