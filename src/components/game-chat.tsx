'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useFirebase, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, orderBy, serverTimestamp, addDoc, limit } from 'firebase/firestore';
import { MessageSquare, Send, Zap, Users, Loader2 } from 'lucide-react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { ScrollArea } from './ui/scroll-area';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { cn } from '@/lib/utils';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger, SheetDescription } from './ui/sheet';
import { audioManager } from '@/lib/audio-manager';

interface GameChatProps {
    roomCode: string;
    gameType: string;
}

/**
 * @fileOverview Universal Game Chat Node.
 * Synchronized with the hierarchical room path for high-speed tactical interaction.
 */
export function GameChat({ roomCode, gameType }: GameChatProps) {
    const { user, firestore } = useFirebase();
    const [msg, setMsg] = useState('');
    const [isSending, setIsSending] = useState(false);
    const scrollRef = useRef<HTMLDivElement>(null);

    // requirement: Chat path matches games/{gameType}/{roomCode}/chat
    const chatRef = useMemoFirebase(() => {
        if (!firestore) return null;
        return collection(firestore, 'games', gameType, roomCode, 'chat');
    }, [firestore, roomCode, gameType]);

    const chatQuery = useMemoFirebase(() => {
        if (!chatRef) return null;
        return query(chatRef, orderBy('timestamp', 'asc'), limit(100));
    }, [chatRef]);

    const { data: messages } = useCollection(chatQuery);

    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollIntoView({ behavior: 'smooth' });
        }
    }, [messages]);

    const handleSend = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!msg.trim() || !user || !chatRef || isSending) return;

        setIsSending(true);
        audioManager.vibrate(20);
        
        try {
            await addDoc(chatRef, {
                text: msg.trim(),
                senderId: user.uid,
                senderName: user.displayName || 'Player',
                senderAvatar: user.photoURL,
                timestamp: serverTimestamp()
            });
            setMsg('');
        } catch (e) {
            console.error("Game chat transmission failed:", e);
        } finally {
            setIsSending(false);
        }
    };

    return (
        <Sheet>
            <SheetTrigger asChild>
                <Button 
                    variant="outline" 
                    size="icon" 
                    className="fixed bottom-24 right-4 rounded-full h-14 w-14 shadow-2xl bg-primary text-primary-foreground border-none hover:bg-primary/90 z-[100] active:scale-95 transition-transform"
                >
                    <MessageSquare className="h-6 w-6" />
                    {messages && messages.length > 0 && (
                        <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] font-black rounded-full h-5 w-5 flex items-center justify-center animate-bounce border-2 border-background">
                            {messages.length > 9 ? '9+' : messages.length}
                        </span>
                    )}
                </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-full sm:max-w-md p-0 flex flex-col bg-background border-l shadow-2xl z-[200]">
                <SheetHeader className="p-6 border-b bg-primary text-white">
                    <div className="flex items-center gap-4">
                        <div className="h-12 w-12 rounded-[1.2rem] bg-white/20 flex items-center justify-center backdrop-blur-md">
                            <Zap className="h-6 w-6" />
                        </div>
                        <div>
                            <SheetTitle className="text-left font-black italic uppercase tracking-tighter uppercase text-white">Battle Comms</SheetTitle>
                            <SheetDescription className="text-[10px] font-bold uppercase tracking-widest opacity-80">Room: {roomCode}</SheetDescription>
                        </div>
                    </div>
                </SheetHeader>

                <ScrollArea className="flex-1 p-6">
                    <div className="space-y-6">
                        {messages?.map((m: any) => (
                            <div key={m.id} className={cn("flex flex-col gap-1.5", m.senderId === user?.uid ? "items-end" : "items-start")}>
                                <div className={cn("flex items-center gap-2", m.senderId === user?.uid && "flex-row-reverse")}>
                                    <Avatar className="h-6 w-6 border shadow-sm">
                                        <AvatarImage src={m.senderAvatar} />
                                        <AvatarFallback className="text-[8px] font-black">{m.senderName?.[0]}</AvatarFallback>
                                    </Avatar>
                                    <span className="text-[10px] font-bold text-muted-foreground uppercase">{m.senderName}</span>
                                </div>
                                <div className={cn(
                                    "px-4 py-2.5 rounded-2xl text-sm max-w-[85%] shadow-sm leading-relaxed",
                                    m.senderId === user?.uid 
                                        ? "bg-primary text-white rounded-tr-none font-bold" 
                                        : "bg-muted rounded-tl-none font-medium"
                                )}>
                                    {m.text}
                                </div>
                            </div>
                        ))}
                        <div ref={scrollRef} />
                        {(!messages || messages.length === 0) && (
                            <div className="py-20 text-center opacity-20 italic space-y-3">
                                <Users className="h-10 w-10 mx-auto" />
                                <p className="text-xs font-bold uppercase tracking-widest">Awaiting tactical chat...</p>
                            </div>
                        )}
                    </div>
                </ScrollArea>

                <div className="p-6 border-t bg-muted/20 pb-10">
                    <form onSubmit={handleSend} className="flex gap-2">
                        <Input 
                            value={msg}
                            onChange={(e) => setMsg(e.target.value)}
                            placeholder="Type strategy..."
                            disabled={isSending}
                            className="rounded-full bg-background border-none shadow-inner h-12 px-6"
                        />
                        <Button type="submit" size="icon" className="rounded-full h-12 w-12 shrink-0 shadow-lg bg-primary" disabled={!msg.trim() || isSending}>
                            {isSending ? <Loader2 className="h-4 w-4 animate-spin"/> : <Send className="h-4 w-4" />}
                        </Button>
                    </form>
                </div>
            </SheetContent>
        </Sheet>
    );
}
