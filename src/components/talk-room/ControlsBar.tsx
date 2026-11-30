"use client";

import React from 'react';
import { useAudioRoomStore } from '@/lib/audio-room-store';
import { Button } from '@/components/ui/button';
import { 
    Mic, 
    MicOff, 
    Hand, 
    LogOut, 
    Smile, 
    MessageSquare,
    Zap,
    Users
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { audioManager } from '@/lib/audio-manager';
import { useFirebase } from '@/firebase';
import { ref, set, remove, serverTimestamp } from 'firebase/database';

export function ControlsBar({ roomId, onToggleMute }: { roomId: string, onToggleMute: () => void }) {
    const { database, user } = useFirebase() || {};
    const role = useAudioRoomStore(state => state.role);
    const isMuted = useAudioRoomStore(state => state.isMuted);
    const [isHandRaised, setIsHandRaised] = React.useState(false);

    const handleRaiseHand = () => {
        if (!database || !user) return;
        const next = !isHandRaised;
        setIsHandRaised(next);
        audioManager.vibrate(30);

        const path = `talkRoomStates/${roomId}/handRaised/${user.uid}`;
        if (next) {
            set(ref(database, path), { name: user.displayName, timestamp: serverTimestamp() });
        } else {
            remove(ref(database, path));
        }
    };

    return (
        <footer className="p-8 bg-zinc-900/95 backdrop-blur-2xl border-t border-white/10 pb-12 shrink-0">
            <div className="max-w-2xl mx-auto flex items-center justify-between gap-4">
                <div className="flex gap-3">
                    {role !== 'listener' ? (
                        <Button 
                            variant={isMuted ? 'destructive' : 'default'} 
                            className={cn("h-16 w-16 rounded-[1.8rem] shadow-2xl transition-all active:scale-95", !isMuted && "bg-primary")}
                            onClick={onToggleMute}
                        >
                            {isMuted ? <MicOff className="h-7 w-7" /> : <Mic className="h-7 w-7" />}
                        </Button>
                    ) : (
                        <Button 
                            variant="outline"
                            className={cn("h-16 w-16 rounded-[1.8rem] border-white/20 text-white transition-all active:scale-95", isHandRaised && "bg-primary border-none shadow-xl")}
                            onClick={handleRaiseHand}
                        >
                            <Hand className="h-7 w-7" />
                        </Button>
                    )}
                    
                    <Button variant="outline" className="h-16 w-16 rounded-[1.8rem] border-white/20 text-white bg-white/5">
                        <Smile className="h-7 w-7" />
                    </Button>
                </div>

                <div className="flex-1 flex justify-center">
                    {role === 'host' && (
                         <div className="flex items-center gap-2 bg-primary/10 px-4 py-2 rounded-full border border-primary/20">
                            <Zap className="h-4 w-4 text-primary animate-pulse" />
                            <span className="text-[10px] font-black uppercase text-primary">Host Mode</span>
                         </div>
                    )}
                </div>

                <Button 
                    variant="destructive" 
                    className="h-16 px-10 rounded-[1.8rem] font-black uppercase italic tracking-widest shadow-2xl gap-2 active:scale-95 transition-all"
                    onClick={() => window.location.href = '/talkrooms'}
                >
                    <LogOut className="h-5 w-5" /> Leave
                </Button>
            </div>
        </footer>
    );
}
