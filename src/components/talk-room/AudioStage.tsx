'use client';

import React from 'react';
import { useAudioRoomStore } from '@/lib/audio-room-store';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { m, AnimatePresence } from 'framer-motion';
import { MicOff, Crown, Zap } from 'lucide-react';
import { cn } from '@/lib/utils';

/**
 * @fileOverview Neural Audio Stage.
 * Visualizes active speakers with dynamic scaling based on audio levels.
 */

export function AudioStage() {
    const participants = useAudioRoomStore(state => state.participants);
    const activeSpeakers = useAudioRoomStore(state => state.activeSpeakers);
    const audioLevels = useAudioRoomStore(state => state.audioLevels);
    const role = useAudioRoomStore(state => state.role);

    return (
        <div className="grid grid-cols-3 sm:grid-cols-4 gap-8 justify-items-center py-12">
            {/* Stage Grid: Speakers and Hosts */}
            <AnimatePresence>
                {participants.map((p) => {
                    const isSpeaking = activeSpeakers.includes(p.identity);
                    const level = audioLevels[p.identity] || 0;
                    const scale = 1 + (level * 2); // Dynamic scaling node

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
                                {/* Neural Pulse Ring */}
                                <m.div 
                                    animate={{ 
                                        scale: isSpeaking ? scale : 1,
                                        opacity: isSpeaking ? 0.6 : 0 
                                    }}
                                    className="absolute -inset-2 rounded-[2.5rem] bg-primary/20 blur-md pointer-events-none"
                                />
                                
                                <div className={cn(
                                    "rounded-[2.5rem] p-1 transition-all duration-500 relative z-10",
                                    isSpeaking ? "bg-primary shadow-[0_0_30px_rgba(var(--primary),0.4)]" : "bg-white/5"
                                )}>
                                    <Avatar className="h-20 w-20 rounded-[2.2rem] border-4 border-background">
                                        <AvatarImage src={(p as any).metadata?.avatar} className="object-cover" />
                                        <AvatarFallback className="bg-zinc-800 text-white font-black italic">
                                            {p.name?.[0] || 'U'}
                                        </AvatarFallback>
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
                            </div>
                            
                            <div className="text-center">
                                <p className="text-[11px] font-black italic uppercase tracking-tighter truncate w-24">
                                    {p.name || 'Member'}
                                </p>
                                {(p as any).metadata?.isHost && (
                                    <p className="text-[8px] font-bold text-primary uppercase tracking-widest leading-none mt-0.5">Host</p>
                                )}
                            </div>
                        </m.div>
                    );
                })}
            </AnimatePresence>
        </div>
    );
}
