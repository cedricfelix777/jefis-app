
'use client';

import AgoraRTC, { 
  IAgoraRTCClient, 
  ICameraVideoTrack, 
  IMicrophoneAudioTrack 
} from 'agora-rtc-sdk-ng';
import React, { useState, useEffect, useRef } from 'react';
import { Button } from './ui/button';
import { Radio, Loader2, Users, X, Maximize2, Zap, ShieldCheck } from 'lucide-react';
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
 * @fileOverview High-Fidelity Live Streaming Node via Agora.
 * Implements real-time broadcasting and viewer counting for Jefis Reels.
 */
export function LiveStream({ roomId, isHost = false, onClose }: LiveStreamProps) {
    const { toast } = useToast();
    const { user } = useFirebase();
    const [isLive, setIsLive] = useState(false);
    const [viewerCount, setViewerCount] = useState(0);
    const [isLoading, setIsLoading] = useState(false);
    
    const clientRef = useRef<IAgoraRTCClient | null>(null);
    const localVideoTrackRef = useRef<ICameraVideoTrack | null>(null);
    const localAudioTrackRef = useRef<IMicrophoneAudioTrack | null>(null);
    const videoContainerRef = useRef<HTMLDivElement>(null);

    const AGORA_APP_ID = process.env.NEXT_PUBLIC_AGORA_APP_ID;

    const initAgora = async () => {
        if (!AGORA_APP_ID) {
            toast({ 
                variant: 'destructive', 
                title: "Ecosystem Error", 
                description: "Agora App ID not configured. Please define NEXT_PUBLIC_AGORA_APP_ID in your environment." 
            });
            onClose();
            return;
        }

        setIsLoading(true);
        try {
            const client = AgoraRTC.createClient({ mode: 'live', codec: 'h264' });
            clientRef.current = client;

            if (isHost) {
                await client.setClientRole('host');
                
                // Join the channel
                await client.join(AGORA_APP_ID, roomId, null, user?.uid || null);
                
                // Create local tracks
                const audioTrack = await AgoraRTC.createMicrophoneAudioTrack();
                const videoTrack = await AgoraRTC.createCameraVideoTrack();
                
                localAudioTrackRef.current = audioTrack;
                localVideoTrackRef.current = videoTrack;

                if (videoContainerRef.current) {
                    videoTrack.play(videoContainerRef.current);
                }

                // Publish local tracks
                await client.publish([audioTrack, videoTrack]);
                setIsLive(true);
                audioManager.playSFX('click');
                toast({ title: "Signal Live! 🔴", description: "You are broadcasting to the ecosystem." });
            } else {
                await client.setClientRole('audience');
                await client.join(AGORA_APP_ID, roomId, null, user?.uid || null);
                
                client.on('user-published', async (remoteUser, mediaType) => {
                    await client.subscribe(remoteUser, mediaType);
                    if (mediaType === 'video') {
                        remoteUser.videoTrack?.play(videoContainerRef.current!);
                    }
                    if (mediaType === 'audio') {
                        remoteUser.audioTrack?.play();
                    }
                    setIsLive(true);
                });

                client.on('user-left', () => {
                    onClose();
                    toast({ title: "Broadcast Ended" });
                });
            }

            // Monitor Viewers
            client.on('peer-online', () => setViewerCount(prev => prev + 1));
            client.on('peer-offline', () => setViewerCount(prev => Math.max(0, prev - 1)));

        } catch (error) {
            console.error("Agora Protocol Failure:", error);
            toast({ variant: 'destructive', title: "Signal Failure" });
            onClose();
        } finally {
            setIsLoading(false);
        }
    };

    const stopLive = async () => {
        localAudioTrackRef.current?.stop();
        localAudioTrackRef.current?.close();
        localVideoTrackRef.current?.stop();
        localVideoTrackRef.current?.close();
        if (clientRef.current) {
            await clientRef.current.leave();
        }
        setIsLive(false);
        onClose();
    };

    useEffect(() => {
        initAgora();
        return () => {
            stopLive();
        };
    }, []);

    return (
        <div className="fixed inset-0 z-[2000] bg-black flex flex-col items-center justify-center animate-in fade-in duration-300">
            {/* Video Stage */}
            <div ref={videoContainerRef} className="relative h-full w-full bg-zinc-900 overflow-hidden md:rounded-[3rem] md:h-[95vh] md:w-[500px]">
                {!isLive && !isLoading && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center text-white gap-6">
                        <Loader2 className="h-10 w-10 animate-spin text-primary" />
                        <p className="text-[10px] font-black uppercase tracking-[0.3em] opacity-40">Syncing Live Node</p>
                    </div>
                )}

                {isLoading && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center text-white gap-6 z-50 bg-black/40 backdrop-blur-sm">
                        <Loader2 className="h-12 w-12 animate-spin text-primary" />
                        <p className="text-[10px] font-black uppercase tracking-[0.3em]">Connecting to Agora Network</p>
                    </div>
                )}

                {/* Overlays */}
                <div className="absolute top-8 left-6 z-50 flex flex-col gap-3 pointer-events-none">
                    <div className="flex items-center gap-2">
                        <div className="bg-red-600 px-3 py-1 rounded-full flex items-center gap-2 shadow-xl animate-pulse">
                            <Radio className="h-3 w-3 text-white" />
                            <span className="text-[10px] font-black uppercase text-white">LIVE</span>
                        </div>
                        <div className="bg-black/40 backdrop-blur-md px-3 py-1 rounded-full flex items-center gap-2 border border-white/10">
                            <Users className="h-3 w-3 text-white" />
                            <span className="text-[10px] font-black text-white">{viewerCount}</span>
                        </div>
                    </div>
                    <div className="bg-primary/20 backdrop-blur-md border border-primary/40 px-3 py-1 rounded-full flex items-center gap-2 self-start">
                        <ShieldCheck className="h-3 w-3 text-primary" />
                        <span className="text-[8px] font-black uppercase text-white tracking-widest">Secure Jefis Broadcast</span>
                    </div>
                </div>

                <Button 
                    variant="ghost" 
                    size="icon" 
                    className="absolute top-8 right-6 z-50 text-white rounded-full bg-black/20 hover:bg-white/10" 
                    onClick={stopLive}
                >
                    <X className="h-6 w-6" />
                </Button>

                <div className="absolute bottom-12 left-0 right-0 z-50 flex flex-col items-center gap-6 px-8 pointer-events-auto">
                    <div className="w-full space-y-2 text-center sm:text-left">
                        <p className="text-white text-xl font-black italic uppercase tracking-tighter drop-shadow-lg">
                            {isHost ? `Broadcasting: ${user?.displayName || 'Jefis Member'}` : `Watching Transmission`}
                        </p>
                        <p className="text-white/60 text-xs font-medium italic leading-relaxed">
                            "Live commerce and community interaction active. Engage through the chat node."
                        </p>
                    </div>
                    
                    <div className="flex items-center gap-4">
                        <Button variant="outline" size="icon" className="h-14 w-14 rounded-full border-white/20 bg-black/40 text-white backdrop-blur-md">
                            <Zap className="h-6 w-6" />
                        </Button>
                        <Button className="h-16 px-10 rounded-full bg-primary text-white font-black uppercase italic tracking-widest shadow-2xl shadow-primary/20">
                            Interact
                        </Button>
                    </div>
                </div>
            </div>
        </div>
    );
}
