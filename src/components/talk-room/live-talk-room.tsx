'use client';

import React, { useState, useEffect, useRef, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { useFirebase, useDoc, useMemoFirebase } from '@/firebase';
import { doc, updateDoc, arrayUnion, arrayRemove, serverTimestamp, increment, deleteDoc, onSnapshot } from 'firebase/firestore';
import { ref, onValue, set, remove, push, serverTimestamp as rtdbTimestamp } from 'firebase/database';
import { 
    X, 
    Mic, 
    MicOff, 
    Hand, 
    Smile, 
    Users, 
    ShieldCheck, 
    Loader2, 
    Zap, 
    LogOut,
    Crown,
    CheckCircle2,
    MessageSquare,
    Send,
    Radio,
    Sparkles,
    HandMetal
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Card, CardContent } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { audioManager } from '@/lib/audio-manager';
import { motion, AnimatePresence } from 'framer-motion';

/**
 * @fileOverview High-Fidelity Live Audio Room.
 * Uses Agora for low-latency audio transmission and RTDB for real-time interaction nodes.
 */

const REACTION_EMOJIS = ["❤️", "👏", "🔥", "💯", "🙌", "😲"];

export function LiveTalkRoom({ roomId }: { roomId: string }) {
    const { firestore, database, user } = useFirebase() || {};
    const router = useRouter();
    const { toast } = useToast();

    // 1. Data Node States
    const [role, setRole] = useState<'host' | 'speaker' | 'listener'>('listener');
    const [isMuted, setIsMuted] = useState(true);
    const [isHandRaised, setIsHandRaised] = useState(false);
    const [chatMsg, setChatMsg] = useState("");
    const [isReady, setIsReady] = useState(false);
    const [activeSpeakers, setActiveSpeakers] = useState<string[]>([]);
    
    // Live Pulse States (RTDB)
    const [requests, setRequests] = useState<any[]>([]);
    const [reactions, setReactions] = useState<any[]>([]);
    const [messages, setMessages] = useState<any[]>([]);

    const roomRef = useMemoFirebase(() => (firestore ? doc(firestore, 'talkRooms', roomId) : null), [firestore, roomId]);
    const { data: room, isLoading: roomLoading } = useDoc<any>(roomRef);

    const clientRef = useRef<any>(null);
    const localTrackRef = useRef<any>(null);

    // 2. Audio Synchronization Pulse
    useEffect(() => {
        if (!room || !user || !database) return;

        const initAudio = async () => {
            try {
                const AgoraRTC = (await import('agora-rtc-sdk-ng')).default;
                const client = AgoraRTC.createClient({ mode: 'live', codec: 'vp8' });
                clientRef.current = client;

                const APP_ID = process.env.NEXT_PUBLIC_AGORA_APP_ID;
                if (!APP_ID) throw new Error("Missing AGORA_APP_ID");

                const isHost = room.hostId === user.uid;
                const currentRole = isHost ? 'host' : (room.speakerIds?.includes(user.uid) ? 'speaker' : 'listener');
                setRole(currentRole);

                await client.join(APP_ID, roomId, null, user.uid);
                
                if (currentRole !== 'listener') {
                    await client.setClientRole('host'); // Agora 'host' means speaker
                    const audioTrack = await AgoraRTC.createMicrophoneAudioTrack();
                    localTrackRef.current = audioTrack;
                    await client.publish([audioTrack]);
                    setIsMuted(false);
                } else {
                    await client.setClientRole('audience');
                }

                client.on('user-published', async (remoteUser: any, mediaType: string) => {
                    await client.subscribe(remoteUser, mediaType);
                    if (mediaType === 'audio') {
                        remoteUser.audioTrack?.play();
                        setActiveSpeakers(prev => [...new Set([...prev, remoteUser.uid.toString()])]);
                    }
                });

                client.on('user-unpublished', (remoteUser: any) => {
                    setActiveSpeakers(prev => prev.filter(id => id !== remoteUser.uid.toString()));
                });

                setIsReady(true);
            } catch (err) {
                console.error("Audio Engine Failure:", err);
                toast({ variant: 'destructive', title: "Signal Lost", description: "Could not establish audio link." });
                router.push('/talkrooms');
            }
        };

        initAudio();

        // RTDB Pulse Listeners
        const reqRef = ref(database, `talkRoomStates/${roomId}/handRaised`);
        const reactRef = ref(database, `talkRoomStates/${roomId}/reactions`);
        const chatRef = ref(database, `talkRoomStates/${roomId}/chat`);

        onValue(reqRef, (snap) => setRequests(snap.exists() ? Object.entries(snap.val()).map(([id, val]: any) => ({ userId: id, ...val })) : []));
        onValue(reactRef, (snap) => {
            if (snap.exists()) {
                const data = snap.val();
                setReactions(Object.values(data));
                // Auto-clear reaction pulses locally
                setTimeout(() => setReactions([]), 3000);
            }
        });
        onValue(chatRef, (snap) => setMessages(snap.exists() ? Object.values(snap.val()).slice(-20) : []));

        // Increment Listener Count on Join
        updateDoc(roomRef!, { listenerCount: increment(1) });

        return () => {
            if (localTrackRef.current) {
                localTrackRef.current.stop();
                localTrackRef.current.close();
            }
            clientRef.current?.leave();
            if (roomRef) updateDoc(roomRef, { listenerCount: increment(-1) });
        };
    }, [roomId, room?.id, user?.uid]);

    // 3. Tactical Actions
    const handleMuteToggle = async () => {
        if (!localTrackRef.current) return;
        const nextState = !isMuted;
        await localTrackRef.current.setEnabled(!nextState);
        setIsMuted(nextState);
        audioManager.vibrate(20);
    };

    const handleRaiseHand = () => {
        if (!database || !user) return;
        const nextState = !isHandRaised;
        setIsHandRaised(nextState);
        audioManager.vibrate(40);
        
        const myReqRef = ref(database, `talkRoomStates/${roomId}/handRaised/${user.uid}`);
        if (nextState) {
            set(myReqRef, { name: user.displayName, avatar: user.photoURL, timestamp: rtdbTimestamp() });
            toast({ title: "Hand Raised ✋", description: "The host has been notified." });
        } else {
            remove(myReqRef);
        }
    };

    const handleReaction = (emoji: string) => {
        if (!database || !user) return;
        audioManager.vibrate(10);
        const pulseRef = ref(database, `talkRoomStates/${roomId}/reactions`);
        push(pulseRef, { emoji, userId: user.uid, userName: user.displayName, timestamp: rtdbTimestamp() });
    };

    const handleSendChat = (e: React.FormEvent) => {
        e.preventDefault();
        if (!chatMsg.trim() || !database || !user) return;
        const msgRef = ref(database, `talkRoomStates/${roomId}/chat`);
        push(msgRef, { text: chatMsg.trim(), userName: user.displayName, userId: user.uid, timestamp: rtdbTimestamp() });
        setChatMsg("");
    };

    const handlePromote = async (targetId: string, name: string) => {
        if (role !== 'host' || !roomRef) return;
        audioManager.vibrate(50);
        await updateDoc(roomRef, { speakerIds: arrayUnion(targetId) });
        remove(ref(database!, `talkRoomStates/${roomId}/handRaised/${targetId}`));
        toast({ title: "Authorized Node 🎙️", description: `${name} is now a Speaker.` });
    };

    const handleEndRoom = async () => {
        if (role !== 'host' || !roomRef) return;
        if (confirm("Terminate Transmission? This will end the talk for everyone.")) {
            await deleteDoc(roomRef);
            remove(ref(database!, `talkRoomStates/${roomId}`));
            router.push('/talkrooms');
        }
    };

    if (roomLoading || !isReady) return (
        <div className="h-screen flex flex-col items-center justify-center bg-zinc-950 gap-6">
            <Radio className="h-12 w-12 text-orange-600 animate-pulse" />
            <div className="text-center space-y-1">
                <p className="text-[10px] font-black uppercase tracking-[0.4em] text-orange-600/40">Synchronizing Audio Node</p>
                <Loader2 className="h-4 w-4 animate-spin text-orange-600 mx-auto" />
            </div>
        </div>
    );

    if (!room) return null;

    return (
        <div className="fixed inset-0 z-[1000] bg-[#050505] text-white flex flex-col overflow-hidden animate-in fade-in duration-700">
            {/* 1. Header Protocol */}
            <header className="p-6 bg-gradient-to-b from-black/80 to-transparent flex items-center justify-between shrink-0">
                <div className="flex items-center gap-4">
                    <div className="bg-red-600 px-3 py-1 rounded-full flex items-center gap-2 animate-pulse shadow-xl">
                        <Radio className="h-3.5 w-3.5" />
                        <span className="text-[10px] font-black uppercase tracking-widest">LIVE</span>
                    </div>
                    <div className="space-y-0.5">
                        <h2 className="text-xl font-black italic uppercase tracking-tighter truncate max-w-[200px]">{room.title}</h2>
                        <div className="flex items-center gap-2">
                             <span className="text-[8px] font-black uppercase text-orange-600 tracking-widest">{room.category}</span>
                             <div className="h-1 w-1 rounded-full bg-white/20" />
                             <span className="text-[8px] font-bold text-white/40 uppercase flex items-center gap-1"><Users className="h-2 w-2"/> {room.listenerCount} Tuning In</span>
                        </div>
                    </div>
                </div>
                <Button variant="ghost" size="icon" className="rounded-full bg-white/5" onClick={() => router.push('/talkrooms')}>
                    <X className="h-6 w-6" />
                </Button>
            </header>

            {/* 2. Visual Stage */}
            <ScrollArea className="flex-1 p-6">
                <div className="max-w-2xl mx-auto space-y-12 pb-32">
                    {/* The Stage */}
                    <section className="space-y-6">
                        <p className="text-center text-[10px] font-black uppercase tracking-[0.3em] text-white/20">The Stage</p>
                        <div className="grid grid-cols-3 sm:grid-cols-4 gap-8 justify-items-center">
                            {/* Host Node */}
                            <StageAvatar 
                                name={room.hostName} 
                                url={room.hostAvatar} 
                                isHost 
                                isSpeaking={activeSpeakers.includes(room.hostId.toString()) || (role === 'host' && !isMuted)} 
                                isMuted={room.hostId === user?.uid ? isMuted : false} 
                            />
                            
                            {/* Speaker Nodes */}
                            {room.speakerIds?.filter((id: string) => id !== room.hostId).map((id: string) => (
                                <StageAvatar 
                                    key={id} 
                                    name={id === user?.uid ? "You" : "Speaker"} 
                                    url="" // Fetching details would be ideal but for MVP we use placeholder
                                    isSpeaking={activeSpeakers.includes(id.toString())} 
                                    isMuted={id === user?.uid ? isMuted : false}
                                />
                            ))}
                        </div>
                    </section>

                    {/* Reaction Pulse Node */}
                    <div className="h-20 relative">
                        <AnimatePresence>
                            {reactions.map((r, i) => (
                                <motion.div
                                    key={i}
                                    initial={{ y: 20, opacity: 0, scale: 0.5 }}
                                    animate={{ y: -100, opacity: 1, scale: 1.5 }}
                                    exit={{ opacity: 0 }}
                                    className="absolute left-1/2 -translate-x-1/2 text-4xl pointer-events-none"
                                    style={{ marginLeft: `${Math.random() * 100 - 50}px` }}
                                >
                                    {r.emoji}
                                </motion.div>
                            ))}
                        </AnimatePresence>
                    </div>

                    {/* Interaction Channels */}
                    <div className="grid md:grid-cols-2 gap-8 pt-10 border-t border-white/5">
                        {/* Live Chat */}
                        <div className="space-y-4">
                            <p className="text-[10px] font-black uppercase tracking-widest text-white/20 flex items-center gap-2">
                                <MessageSquare className="h-3 w-3" /> Side Channel
                            </p>
                            <ScrollArea className="h-48 bg-white/5 rounded-[2rem] p-4 border border-white/5">
                                <div className="space-y-3">
                                    {messages.map((m, i) => (
                                        <div key={i} className="text-xs">
                                            <span className="font-black italic uppercase text-orange-600 mr-2">{m.userName}:</span>
                                            <span className="text-white/70">{m.text}</span>
                                        </div>
                                    ))}
                                    {messages.length === 0 && <p className="text-center py-10 opacity-20 italic text-[10px]">Transmission silent...</p>}
                                </div>
                            </ScrollArea>
                            <form onSubmit={handleSendChat} className="flex gap-2">
                                <Input 
                                    value={chatMsg} 
                                    onChange={e => setChatMsg(e.target.value)} 
                                    placeholder="Add a thought..." 
                                    className="rounded-full bg-white/10 border-none h-11 px-6 text-sm"
                                />
                                <Button type="submit" size="icon" className="rounded-full bg-orange-600 h-11 w-11 shadow-lg shrink-0">
                                    <Send className="h-4 w-4" />
                                </Button>
                            </form>
                        </div>

                        {/* Requests / Moderation */}
                        <div className="space-y-4">
                            <p className="text-[10px] font-black uppercase tracking-widest text-white/20 flex items-center gap-2">
                                <Hand className="h-3 w-3" /> {role === 'host' ? 'Request Queue' : 'Protocol'}
                            </p>
                            <div className="bg-white/5 rounded-[2rem] p-6 border border-white/5 h-full">
                                {role === 'host' ? (
                                    <div className="space-y-3">
                                        {requests.map(req => (
                                            <div key={req.userId} className="flex items-center justify-between bg-black/40 p-3 rounded-2xl border border-white/5 animate-in slide-in-from-right-2">
                                                <div className="flex items-center gap-3">
                                                    <Avatar className="h-8 w-8">
                                                        <AvatarImage src={req.avatar} />
                                                        <AvatarFallback className="text-[10px] font-black">{req.name?.[0]}</AvatarFallback>
                                                    </Avatar>
                                                    <span className="text-xs font-bold">{req.name}</span>
                                                </div>
                                                <Button size="sm" className="rounded-xl h-8 bg-orange-600 text-[9px] font-black uppercase" onClick={() => handlePromote(req.userId, req.name)}>Stage</Button>
                                            </div>
                                        ))}
                                        {requests.length === 0 && <p className="text-center py-10 opacity-20 italic text-[10px]">No hands raised.</p>}
                                    </div>
                                ) : (
                                    <div className="space-y-4 text-center">
                                        <div className="h-12 w-12 bg-orange-600/10 rounded-2xl flex items-center justify-center mx-auto text-orange-600">
                                            <ShieldCheck className="h-6 w-6" />
                                        </div>
                                        <p className="text-[10px] font-medium italic text-white/50 leading-relaxed px-4">
                                            "Listeners are muted by default. Raise your hand to request speaking authorization from the host."
                                        </p>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </ScrollArea>

            {/* 3. Control Protocol (Fixed Bottom) */}
            <footer className="p-8 bg-zinc-900/95 backdrop-blur-2xl border-t border-white/10 pb-12">
                <div className="max-w-2xl mx-auto flex items-center justify-between gap-4">
                    <div className="flex gap-3">
                        {role !== 'listener' ? (
                            <Button 
                                variant={isMuted ? 'destructive' : 'default'} 
                                className={cn("h-16 w-16 rounded-[1.8rem] shadow-2xl transition-all active:scale-95", !isMuted && "bg-orange-600")}
                                onClick={handleMuteToggle}
                            >
                                {isMuted ? <MicOff className="h-7 w-7" /> : <Mic className="h-7 w-7" />}
                            </Button>
                        ) : (
                            <Button 
                                variant="outline"
                                className={cn("h-16 w-16 rounded-[1.8rem] border-white/20 text-white transition-all active:scale-95", isHandRaised && "bg-orange-600 border-none shadow-xl")}
                                onClick={handleRaiseHand}
                            >
                                <Hand className="h-7 w-7" />
                            </Button>
                        )}
                        
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <Button variant="outline" className="h-16 w-16 rounded-[1.8rem] border-white/20 text-white bg-white/5">
                                    <Smile className="h-7 w-7" />
                                </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent side="top" className="flex gap-2 p-3 rounded-full bg-zinc-900 border-white/10 shadow-2xl">
                                {REACTION_EMOJIS.map(emoji => (
                                    <button key={emoji} onClick={() => handleReaction(emoji)} className="text-2xl p-1 transition-transform hover:scale-125 active:scale-90">{emoji}</button>
                                ))}
                            </DropdownMenuContent>
                        </DropdownMenu>
                    </div>

                    <div className="flex-1 flex justify-center">
                        {role === 'host' && (
                             <Button variant="ghost" className="rounded-full gap-2 text-red-500 font-black uppercase italic tracking-widest text-[10px]" onClick={handleEndRoom}>
                                <Zap className="h-4 w-4" /> End Transmission
                             </Button>
                        )}
                    </div>

                    <Button 
                        variant="destructive" 
                        className="h-16 px-10 rounded-[1.8rem] font-black uppercase italic tracking-widest shadow-2xl gap-2 active:scale-95 transition-all"
                        onClick={() => router.push('/talkrooms')}
                    >
                        <LogOut className="h-5 w-5" /> Leave
                    </Button>
                </div>
            </footer>
        </div>
    );
}

function StageAvatar({ name, url, isHost, isSpeaking, isMuted }: any) {
    return (
        <div className="flex flex-col items-center gap-3 group">
            <div className="relative">
                <div className={cn(
                    "rounded-[2.5rem] p-1 transition-all duration-500",
                    isSpeaking ? "bg-orange-600 scale-110 shadow-[0_0_30px_rgba(234,88,12,0.4)]" : "bg-white/5 group-hover:bg-white/10"
                )}>
                    <Avatar className="h-20 w-20 rounded-[2.2rem] border-4 border-[#050505]">
                        <AvatarImage src={url} className="object-cover" />
                        <AvatarFallback className="bg-zinc-800 text-white font-black italic">{name[0]}</AvatarFallback>
                    </Avatar>
                </div>
                {isHost && (
                    <div className="absolute -top-2 -right-2 bg-yellow-400 p-1.5 rounded-xl shadow-lg border-2 border-[#050505]">
                        <Crown className="h-3 w-3 text-black fill-current" />
                    </div>
                )}
                {isMuted && (
                    <div className="absolute -bottom-1 -right-1 bg-red-600 p-1.5 rounded-xl shadow-lg border-2 border-[#050505]">
                        <MicOff className="h-3 w-3 text-white" />
                    </div>
                )}
            </div>
            <div className="text-center">
                <p className="text-[11px] font-black italic uppercase tracking-tighter truncate w-24">{name}</p>
                {isHost && <p className="text-[8px] font-bold text-orange-600 uppercase tracking-widest leading-none mt-0.5">Host</p>}
            </div>
        </div>
    );
}

// Re-using common components
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
