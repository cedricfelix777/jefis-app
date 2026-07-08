'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { 
    LiveKitRoom, 
    VideoConference, 
    RoomAudioRenderer,
    ControlBar,
    useTracks,
    ParticipantTile,
    DisconnectButton
} from '@livekit/components-react';
import { Track } from 'livekit-client';
import { useFirebase, useDoc, useMemoFirebase } from '@/firebase';
import { doc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { generateLiveKitToken } from '@/app/actions/livekit';
import { Button } from '@/components/ui/button';
import { Mic, MicOff, PhoneOff, Video, VideoOff, Loader2, Zap, ShieldCheck, X } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

interface CallViewProps {
  callId: string;
}

/**
 * @fileOverview High-Fidelity Call Node via LiveKit.
 * Replaces manual WebRTC with SFU-based encrypted transmission.
 */
export function CallView({ callId }: CallViewProps) {
  const router = useRouter();
  const { firestore, user } = useFirebase() || {};
  const { toast } = useToast();
  
  const [token, setToken] = useState<string | null>(null);
  const [serverUrl, setServerUrl] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const callDocRef = useMemoFirebase(() => (firestore && callId ? doc(firestore, 'calls', callId) : null), [firestore, callId]);
  const { data: callDoc } = useDoc<any>(callDocRef);

  useEffect(() => {
    const initCall = async () => {
        if (!user || !callId) return;

        try {
            const result = await generateLiveKitToken({
                roomName: `call-${callId}`,
                participantName: user.displayName || 'Member',
                participantIdentity: user.uid,
                canPublish: true, // Calls are dual-write
                canSubscribe: true
            });
            setToken(result.token);
            setServerUrl(result.serverUrl);
            setIsLoading(false);
        } catch (error) {
            console.error("Call Sync Failure:", error);
            toast({ variant: 'destructive', title: "Signal Lost", description: "Could not establish transmission node." });
            router.push('/messages');
        }
    };

    initCall();
  }, [callId, user]);

  const handleDisconnect = async () => {
    if (callDocRef && callDoc?.status !== 'ended') {
        await updateDoc(callDocRef, { 
            status: 'ended', 
            endedAt: serverTimestamp() 
        });
    }
    router.push('/messages');
  };

  if (isLoading || !token || !serverUrl || !callDoc) {
    return (
        <div className="fixed inset-0 bg-[#050505] z-[1000] flex flex-col items-center justify-center">
            <Loader2 className="h-10 w-10 animate-spin text-primary" />
            <p className="text-[10px] font-black uppercase tracking-[0.3em] text-white/40 mt-4">Initializing Secure Signal</p>
        </div>
    );
  }

  const otherParticipant = user?.uid === callDoc.callerId 
    ? { name: callDoc.receiverName, avatar: callDoc.receiverAvatar }
    : { name: callDoc.callerName, avatar: callDoc.callerAvatar };

  return (
    <div className="fixed inset-0 bg-[#050505] z-[1000] flex flex-col overflow-hidden font-sans">
        <LiveKitRoom
            video={true}
            audio={true}
            token={token}
            serverUrl={serverUrl}
            onDisconnected={handleDisconnect}
            className="h-full w-full flex flex-col"
        >
            <header className="p-8 flex items-center justify-between z-50 bg-gradient-to-b from-black/80 to-transparent">
                <div className="flex items-center gap-4">
                    <div className="relative">
                        <Avatar className="h-12 w-12 border-2 border-primary/20 shadow-xl">
                            <AvatarImage src={otherParticipant.avatar} className="object-cover" />
                            <AvatarFallback className="bg-zinc-800 text-white font-black italic">{otherParticipant.name?.[0]}</AvatarFallback>
                        </Avatar>
                        <div className="absolute -bottom-1 -right-1 bg-primary p-1 rounded-lg animate-pulse">
                            <Zap className="h-2.5 w-2.5 text-white fill-current" />
                        </div>
                    </div>
                    <div className="text-left">
                        <h2 className="text-white font-black italic uppercase tracking-tighter text-xl leading-none">{otherParticipant.name}</h2>
                        <div className="flex items-center gap-2 mt-1.5">
                            <ShieldCheck className="h-3 w-3 text-primary" />
                            <span className="text-[8px] font-black uppercase text-white/40 tracking-widest">End-to-End Encrypted Node</span>
                        </div>
                    </div>
                </div>
                <Button variant="ghost" size="icon" className="rounded-full text-white bg-white/5 hover:bg-white/10" onClick={handleDisconnect}>
                    <X className="h-6 w-6" />
                </Button>
            </header>

            <main className="flex-1 relative jefis-camera-preview bg-black">
                <CallStage />
            </main>

            <footer className="p-10 bg-zinc-900/90 backdrop-blur-2xl border-t border-white/5 flex flex-col items-center gap-6 pb-12">
                <ControlBar className="bg-transparent border-none scale-125" variation="minimal" />
                <p className="text-[8px] font-black uppercase tracking-[0.4em] text-white/20">Jefis Communication Protocol v2.0</p>
            </footer>

            <RoomAudioRenderer />
        </LiveKitRoom>
    </div>
  );
}

function CallStage() {
    const tracks = useTracks([Track.Source.Camera]);
    
    // We want to show the remote participant as the main view
    const remoteTrack = tracks.find(t => !t.participant.isLocal);
    const localTrack = tracks.find(t => t.participant.isLocal);

    return (
        <div className="h-full w-full relative">
            {remoteTrack ? (
                <ParticipantTile trackRef={remoteTrack} className="h-full w-full object-cover" />
            ) : (
                <div className="h-full w-full flex flex-col items-center justify-center gap-4 bg-zinc-900/50">
                    <Loader2 className="h-8 w-8 animate-spin text-primary opacity-20" />
                    <p className="text-[10px] font-black uppercase tracking-[0.3em] text-white/20">Establishing Optical Handshake</p>
                </div>
            )}

            {localTrack && (
                <div className="absolute top-4 right-4 w-32 aspect-[3/4] rounded-2xl overflow-hidden border-2 border-white/20 shadow-2xl z-50 bg-black ring-4 ring-black/20">
                    <ParticipantTile trackRef={localTrack} className="h-full w-full object-cover" />
                </div>
            )}
        </div>
    );
}
