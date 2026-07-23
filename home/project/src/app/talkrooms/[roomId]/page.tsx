'use client';

import React, { use } from 'react';
import { useLiveKitRoom } from '@/hooks/useLiveKitRoom';
import { AudioStage } from '@/components/talk-room/AudioStage';
import { ControlsBar } from '@/components/talk-room/ControlsBar';
import { useDoc, useFirebase, useMemoFirebase } from '@/firebase';
import { doc } from 'firebase/firestore';
import { Loader2, Radio, X, ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useRouter } from 'next/navigation';
import { HydratedStateGuard } from '@/components/guards/HydratedStateGuard';
import { LazyMotion, domMax } from 'framer-motion';

/**
 * @fileOverview LiveKit Audio Room Entry Point.
 * Optimized with Next.js 15 Async Params Protocol.
 */

interface TalkRoomPageProps {
    params: Promise<{ roomId: string }>;
}

export default function TalkRoomPage({ params }: TalkRoomPageProps) {
    // Next.js 15 Protocol: Unwrap params Promise in a client component
    const { roomId } = use(params);
    const router = useRouter();
    const { firestore, user } = useFirebase() || {};

    const roomRef = useMemoFirebase(() => (firestore ? doc(firestore, 'talkRooms', roomId) : null), [firestore, roomId]);
    const { data: roomDoc, isLoading } = useDoc<any>(roomRef);

    const initialRole = user?.uid === roomDoc?.hostId ? 'host' : 'listener';
    const { toggleMute, room } = useLiveKitRoom(roomId, initialRole);

    if (isLoading || !roomDoc) return (
        <div className="h-screen flex flex-col items-center justify-center bg-zinc-950 gap-6">
            <Radio className="h-12 w-12 text-primary animate-pulse" />
            <div className="text-center space-y-1">
                <p className="text-[10px] font-black uppercase tracking-[0.4em] text-primary/40">Synchronizing Neural Audio Node</p>
                <Loader2 className="h-4 w-4 animate-spin text-primary mx-auto" />
            </div>
        </div>
    );

    return (
        <HydratedStateGuard>
            <LazyMotion features={domMax}>
                <div 
                  className="fixed inset-0 z-[1000] bg-[#050505] text-white flex flex-col overflow-hidden animate-in fade-in duration-700"
                  data-lk-theme="default"
                >
                    <header className="p-6 bg-gradient-to-b from-black/80 to-transparent flex items-center justify-between shrink-0">
                        <div className="flex items-center gap-4">
                            <div className="bg-red-600 px-3 py-1 rounded-full flex items-center gap-2 animate-pulse shadow-xl">
                                <Radio className="h-3.5 w-3.5" />
                                <span className="text-[10px] font-black uppercase tracking-widest">LIVE</span>
                            </div>
                            <div className="space-y-0.5">
                                <h2 className="text-xl font-black italic uppercase tracking-tighter truncate max-w-[200px]">{roomDoc.title}</h2>
                                <div className="flex items-center gap-2">
                                     <span className="text-[8px] font-black uppercase text-primary tracking-widest">{roomDoc.category}</span>
                                     <div className="h-1 w-1 rounded-full bg-white/20" />
                                     <span className="text-[8px] font-bold text-white/40 uppercase flex items-center gap-1">SFU Optimized</span>
                                </div>
                            </div>
                        </div>
                        <Button variant="ghost" size="icon" className="rounded-full bg-white/5" onClick={() => router.push('/talkrooms')}>
                            <X className="h-6 w-6" />
                        </Button>
                    </header>

                    <main className="flex-1 overflow-y-auto">
                        <div className="max-w-4xl mx-auto px-6">
                            <AudioStage />
                        </div>
                    </main>

                    <ControlsBar roomId={roomId} onToggleMute={toggleMute} />

                    <div className="absolute bottom-32 left-1/2 -translate-x-1/2 flex items-center gap-2 opacity-30 pointer-events-none">
                        <ShieldCheck className="h-4 w-4 text-primary" />
                        <span className="text-[8px] font-black uppercase tracking-[0.4em]">Encrypted Transmission Node</span>
                    </div>
                </div>
            </LazyMotion>
        </HydratedStateGuard>
    );
}
