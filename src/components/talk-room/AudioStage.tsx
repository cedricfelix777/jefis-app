'use client';

import React from 'react';
import { 
    useParticipants, 
    ParticipantContext,
    AudioVisualizer,
    AudioTrack
} from '@livekit/components-react';
import { Track } from 'livekit-client';
import { m, AnimatePresence } from 'framer-motion';
import { MicOff, Zap, User } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { cn } from '@/lib/utils';

/**
 * @fileOverview Neural Audio Stage.
 * HARDENED: Wrapped JSON.parse in try-catch to prevent "Coordinate Mismatch" crashes.
 */

export function AudioStage() {
    const participants = useParticipants();

    const getParticipantMetadata = (p: any) => {
        if (!p.metadata) return { avatar: '', isHost: false };
        try {
            return JSON.parse(p.metadata);
        } catch (e) {
            return { avatar: '', isHost: false };
        }
    };

    return (
        <div className="grid grid-cols-3 sm:grid-cols-4 gap-8 justify-items-center py-12">
            <AnimatePresence>
                {participants.map((p) => {
                    const meta = getParticipantMetadata(p);
                    return (
                        <m.div 
                            key={p.sid}
                            layout
                            initial={{ opacity: 0, scale: 0.8 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.5 }}
                            className="flex flex-col items-center gap-3 group"
                        >
                            <div className="relative">
                                <ParticipantContext.Provider value={p}>
                                    <div className="rounded-[2.5rem] p-1 transition-all duration-500 relative z-10 bg-white/5">
                                        <Avatar className="h-20 w-20 rounded-[2.2rem] border-4 border-background overflow-hidden relative">
                                            <AvatarImage src={meta.avatar} className="object-cover" />
                                            <AvatarFallback className="bg-zinc-800 text-white font-black italic">
                                                {p.name?.[0] || 'U'}
                                            </AvatarFallback>
                                            
                                            <div className="absolute bottom-0 left-0 right-0 h-1 bg-primary/20">
                                                <AudioVisualizer 
                                                    participant={p}
                                                    className="w-full h-full text-primary"
                                                    barWidth={2}
                                                    gap={1}
                                                />
                                            </div>
                                        </Avatar>
                                    </div>

                                    {p.isSpeaking && (
                                        <div className="absolute -top-2 -right-2 bg-primary p-1.5 rounded-xl shadow-lg border-2 border-background animate-pulse z-20">
                                            <Zap className="h-3 w-3 text-white fill-current" />
                                        </div>
                                    )}
                                    
                                    {!p.isMicrophoneEnabled && (
                                        <div className="absolute -bottom-1 -right-1 bg-red-600 p-1.5 rounded-xl shadow-lg border-2 border-background z-20">
                                            <MicOff className="h-3 w-3 text-white" />
                                        </div>
                                    )}

                                    <AudioTrack participant={p} source={Track.Source.Microphone} />
                                </ParticipantContext.Provider>
                            </div>
                            
                            <div className="text-center">
                                <p className="text-[11px] font-black italic uppercase tracking-tighter truncate w-24">
                                    {p.name || 'Member'}
                                </p>
                                {meta.isHost && (
                                    <p className="text-[8px] font-bold text-primary uppercase tracking-widest leading-none mt-0.5">Host</p>
                                )}
                            </div>
                        </m.div>
                    );
                })}
            </AnimatePresence>
            
            {participants.length === 0 && (
                <div className="col-span-full py-20 text-center opacity-20">
                    <User className="h-12 w-12 mx-auto mb-4" />
                    <p className="text-[10px] font-black uppercase tracking-widest">Awaiting Stage Personnel</p>
                </div>
            )}
        </div>
    );
}
