'use client';

import React from 'react';
import { CallView } from '@/components/call-view';

export default function CallPage({ params }: { params: Promise<{ callId: string }> }) {
    const { callId } = React.use(params);
    return <CallView callId={callId} />;
}
