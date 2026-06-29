'use client';

import React from 'react';
import { LiveTalkRoom } from '@/components/talk-room/live-talk-room';

export default function TalkRoomPage({ params: paramsPromise }: { params: Promise<{ roomId: string }> }) {
    const { roomId } = React.use(paramsPromise);
    return <LiveTalkRoom roomId={roomId} />;
}