'use client';

import React from 'react';
import { CallView } from '@/components/call-view';

/**
 * @fileOverview P2P Calling Node.
 * Upgraded to Next.js 15 async routing using React.use(params).
 */

export default function CallPage({ params }: { params: Promise<{ callId: string }> }) {
    // React.use unwrap pattern for high-fidelity client-side route params
    const { callId } = React.use(params);
    return <CallView callId={callId} />;
}
