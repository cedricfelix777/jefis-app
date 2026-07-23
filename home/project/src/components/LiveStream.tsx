'use client';

import React, { useState, useEffect } from 'react';
import { 
    LiveKitRoom, 
    VideoConference, 
    RoomAudioRenderer,
    ControlBar,
    useTracks,
    ParticipantTile,
    TrackLoop
} from '@livekit/components-react';
import { Track } from 'livekit-client';
import { Button } from './ui/button';
import { Radio, Loader2, Users, X, Zap, ShieldCheck } from 'lucide-react';
import { generateLiveKitToken } from '@/app/actions/livekit';
import { useFirebase } from '@/firebase';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';
import { audioManager } from '@/lib/audio-manager';

interface LiveStreamProps {
    roomId: string;
    isHost?: boolean;
    onClose: () => void;
}

/**
 * @fileOverview High-Fidelity Live Streaming Node via LiveKit SFU.
 * Unified architecture for zero-latency video transmission.
 * Hardened with software visual boost filters for perceived clarity.
 */
export function LiveStream({ roomId, isHost = false, onClose }: LiveStreamProps) {
    const { toast } = useToast();
    const { user } = useFirebase() || {};
    const [token, setToken] = useState<string | null>(null);
    const [serverUrl, setServerUrl] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const initSession = async () => {
            if (!user) return;
            try {
                const result = await generateLiveKitToken({
                    roomName: `stream-${roomId}`,
                    participantName: user.displayName || 'Member',
                    participantIdentity: user.uid,
                    canPublish: isHost,
                    canSubscribe: true
                });
                setToken(result.token);
                setServerUrl(result.serverUrl);
                setIsLoading(false);
                if (isHost) {
                    toast({ title: "Broadcast Primed! 🔴" });
                    audioManager.playSFX('click');
                }
            } catch (error) {
                console.error("LiveKit Token Failure:", error);
                toast({ variant: 'destructive', title: "Signal Failure", description: "Could not establish media link." });
                onClose();
            }
        };

        initSession();
    }, [roomId, isHost, user]);

    if (isLoading || !token || !serverUrl) {
        return (
            <div className="fixed inset-0 z-[2000] bg-black flex flex-col items-center justify-center">
                <Loader2 className="h-12 w-12 animate-spin text-primary" />
                <p className="text-[10px] font-black uppercase tracking-[0.3em] text-white/40 mt-4">Syncing Live Node</p>
            </div>
        );
    }

    return (
        <div className="fixed inset-0 z-[2000] bg-black flex flex-col items-center justify-center animate-in fade-in duration-300">
            <div className="relative h-full w-full bg-zinc-950 overflow-hidden md:rounded-[3rem] md:h-[95vh] md:w-[500px] border-4 border-white/5">
                <LiveKitRoom
                    video={isHost}
                    audio={isHost}
                    token={token}
                    serverUrl={serverUrl}
                    onDisconnected={onClose}
                    className="h-full w-full"
                    data-lk-theme="default"
                >
                    {/* High-Fidelity Video Stage */}
                    <div className="h-full w-full relative jefis-camera-preview">
                        <StreamStage isHost={isHost} />
                    </div>

                    {/* Status Overlays */}
                    <div className="absolute top-8 left-6 z-50 flex flex-col gap-3 pointer-events-none">
                        <div className="flex items-center gap-2">
                            <div className="bg-red-600 px-3 py-1 rounded-full flex items-center gap-2 shadow-xl animate-pulse">
                                <Radio className="h-3.5 w-3.5 text-white" />
                                <span className="text-[10px] font-black uppercase text-white">LIVE</span>
                            </div>
                        </div>
                        <div className="bg-primary/20 backdrop-blur-md border border-primary/40 px-3 py-1 rounded-full flex items-center gap-2 self-start">
                            <ShieldCheck className="h-3.5 w-3.5 text-primary" />
                            <span className="text-[8px] font-black uppercase text-white tracking-widest">SFU Secured</span>
                        </div>
                    </div>

                    <Button 
                        variant="ghost" 
                        size="icon" 
                        className="absolute top-8 right-6 z-50 text-white rounded-full bg-black/40 hover:bg-white/10 backdrop-blur-md" 
                        onClick={onClose}
                    >
                        <X className="h-6 w-6" />
                    </Button>

                    <div className="absolute bottom-8 left-0 right-0 z-50 flex justify-center px-8">
                        {isHost ? (
                            <ControlBar className="bg-black/40 backdrop-blur-xl border-white/10 rounded-2xl" variation="minimal" />
                        ) : (
                            <div className="w-full text-center space-y-4">
                                <p className="text-xl font-black italic uppercase tracking-tighter text-white drop-shadow-lg">Watching Transmission</p>
                                <Button className="h-14 px-10 rounded-full bg-primary text-white font-black uppercase italic tracking-widest shadow-2xl transition-transform active:scale-95">
                                    Send Reaction node
                                </Button>
                            </div>
                        )}
                    </div>

                    <RoomAudioRenderer />
                </LiveKitRoom>
            </div>
        </div>
    );
}

function StreamStage({ isHost }: { isHost: boolean }) {
    const tracks = useTracks([Track.Source.Camera]);
    
    // In a broadcast, we usually only care about the host's video
    const hostTrack = tracks.find(t => t.participant.isLocal || t.participant.permissions?.canPublish);

    return (
        <div className="h-full w-full">
            {hostTrack ? (
                <ParticipantTile trackRef={hostTrack} className="h-full w-full object-cover" />
            ) : (
                <div className="h-full w-full flex flex-col items-center justify-center gap-4 bg-zinc-900">
                    <Loader2 className="h-8 w-8 animate-spin text-primary opacity-20" />
                    <p className="text-[9px] font-black uppercase tracking-widest text-white/20">Establishing Optical Link</p>
                </div>
            )}
        </div>
    );
}
