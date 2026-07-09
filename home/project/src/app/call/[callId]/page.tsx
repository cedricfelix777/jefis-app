'use client';

import React from 'react';
import { CallView } from '@/components/call-view';

/**
 * @fileOverview P2P Calling Node.
 * Static Export Node: Handled as a client-side template.
 */

export async function generateStaticParams() {
    return [{ callId: 'lobby' }];
}

export default function CallPage({ params }: { params: Promise<{ callId: string }> }) {
    const { callId } = React.use(params);
    return <CallView callId={callId} />;
}
