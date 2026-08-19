'use client';

import React, { useState, useEffect } from 'react';
import { 
    LiveKitRoom, 
    RoomAudioRenderer,
    ControlBar,
    useTracks,
    ParticipantTile,
    useParticipants,
    useLocalParticipant,
    AudioVisualizer
} from '@livekit/components-react';
import { Track, RoomEvent, VideoPresets } from 'livekit-client';
import { useFirebase, useDoc, useMemoFirebase } from '@/firebase';
import { doc, updateDoc, increment } from 'firebase/firestore';
import { generateLiveKitToken } from '@/app/actions/livekit';
import { Button } from '@/components/ui/button';
import { 
    Radio, 
    Loader2, 
    X, 
    ShieldCheck,
    Mic,
    MicOff,
    Hand,
    Users,
    Zap
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { audioManager } from '@/lib/audio-manager';
import { m, AnimatePresence } from 'framer-motion';

/**
 * @fileOverview High-Fidelity Live Talk Hub via LiveKit SFU.
 * Replaces Agora to ensure unified ecosystem media standards.
 */

export function LiveTalkRoom({ roomId }: { roomId: string }) {
    const { user, firestore } = useFirebase() || {};
    const router = useRouter();
    const { toast } = useToast();
    
    const [token, setToken] = useState<string | null>(null);
    const [serverUrl, setServerUrl] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    const roomRef = useMemoFirebase(() => (firestore ? doc(firestore, 'talkRooms', roomId) : null), [firestore, roomId]);
    const { data: roomDoc } = useDoc<any>(roomRef);

    useEffect(() => {
        const initSession = async () => {
            if (!user || !roomDoc) return;
            try {
                const isHost = roomDoc.hostId === user.uid;
                const { token, serverUrl } = await generateLiveKitToken({
                    roomName: `talk-${roomId}`,
                    participantName: user.displayName || 'Member',
                    participantIdentity: user.uid,
                    canPublish: isHost || roomDoc.speakerIds?.includes(user.uid),
                    canSubscribe: true
                });
                setToken(token);
                setServerUrl(serverUrl);
                setIsLoading(false);
                
                // Track listener count in Firestore
                await updateDoc(roomRef!, { listenerCount: increment(1) });
            } catch (e) {
                toast({ variant: 'destructive', title: "Signal Lost" });
                router.push('/talkrooms');
            }
        };
        initSession();

        return () => {
            if (roomRef) updateDoc(roomRef, { listenerCount: increment(-1) });
        };
    }, [roomId, user, roomDoc]);

    if (isLoading || !token || !serverUrl) {
        return (
            <div className="fixed inset-0 z-[1000] bg-black flex flex-col items-center justify-center gap-6">
                <Loader2 className="h-12 w-12 animate-spin text-primary" />
                <p className="text-[10px] font-black uppercase tracking-[0.4em] text-white/40">Syncing Talk Node</p>
            </div>
        );
    }

    return (
        <div className="fixed inset-0 z-[1000] bg-[#050505] text-white flex flex-col overflow-hidden animate-in fade-in duration-700">
            <LiveKitRoom
                token={token}
                serverUrl={serverUrl}
                onDisconnected={() => router.push('/talkrooms')}
                className="h-full w-full flex flex-col"
                data-lk-theme="default"
            >
                <header className="p-6 bg-gradient-to-b from-black/80 to-transparent flex items-center justify-between shrink-0">
                    <div className="flex items-center gap-4">
                        <div className="bg-red-600 px-3 py-1 rounded-full flex items-center gap-2 animate-pulse">
                            <Radio className="h-3.5 w-3.5" />
                            <span className="text-[10px] font-black uppercase">LIVE</span>
                        </div>
                        <h2 className="text-xl font-black italic uppercase tracking-tighter truncate max-w-[200px]">{roomDoc?.title}</h2>
                    </div>
                    <Button variant="ghost" size="icon" className="rounded-full bg-white/5" onClick={() => router.push('/talkrooms')}>
                        <X className="h-6 w-6" />
                    </Button>
                </header>

                <main className="flex-1 overflow-y-auto">
                    <div className="max-w-4xl mx-auto px-6 py-12">
                        <TalkStage />
                    </div>
                </main>

                <TalkControls />
                <RoomAudioRenderer />
            </LiveKitRoom>
        </div>
    );
}

function TalkStage() {
    const participants = useParticipants();

    return (
        <div className="grid grid-cols-3 sm:grid-cols-4 gap-8">
            <AnimatePresence>
                {participants.map(p => (
                    <m.div key={p.sid} layout initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} className="flex flex-col items-center gap-3">
                        <div className="relative">
                            <div className={cn("p-1 rounded-[2.5rem] transition-all", p.isSpeaking ? "bg-primary scale-110 shadow-xl" : "bg-white/5")}>
                                <Avatar className="h-20 w-20 rounded-[2.2rem] border-4 border-[#050505]">
                                    <AvatarFallback className="bg-zinc-800 font-black italic">{p.name?.[0]}</AvatarFallback>
                                </Avatar>
                            </div>
                            {p.isSpeaking && (
                                <div className="absolute -top-1 -right-1 bg-primary p-1 rounded-lg border-2 border-background animate-pulse">
                                    <Zap className="h-3 w-3 text-white fill-current" />
                                </div>
                            )}
                        </div>
                        <span className="text-[10px] font-black uppercase tracking-tighter opacity-60 truncate w-20 text-center">{p.name}</span>
                    </m.div>
                ))}
            </AnimatePresence>
        </div>
    );
}

function TalkControls() {
    const { localParticipant } = useLocalParticipant();
    const [isMuted, setIsMuted] = useState(true);

    const toggleMic = async () => {
        const next = !isMuted;
        await localParticipant.setMicrophoneEnabled(!next);
        setIsMuted(next);
        audioManager.vibrate(20);
    };

    return (
        <footer className="p-8 bg-zinc-900/95 backdrop-blur-2xl border-t border-white/10 flex justify-center gap-6 pb-12">
            <Button 
                variant={isMuted ? 'destructive' : 'default'} 
                className="h-16 w-16 rounded-[1.8rem] shadow-2xl"
                onClick={toggleMic}
            >
                {isMuted ? <MicOff /> : <Mic />}
            </Button>
            <Button variant="outline" className="h-16 w-16 rounded-[1.8rem] border-white/10 text-white bg-white/5">
                <Hand className="h-6 w-6" />
            </Button>
            <Button variant="destructive" className="h-16 px-10 rounded-[1.8rem] font-black uppercase italic tracking-widest shadow-xl" onClick={() => window.location.href = '/talkrooms'}>
                Leave Room
            </Button>
        </footer>
    );
}
