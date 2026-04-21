
'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useFirebase, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, orderBy, serverTimestamp, addDoc, limit } from 'firebase/firestore';
import { MessageSquare, Send, Smile, Zap, Users } from 'lucide-react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { ScrollArea } from './ui/scroll-area';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { cn } from '@/lib/utils';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from './ui/sheet';

interface GameChatProps {
    roomCode: string;
    gameType: string;
}

export function GameChat({ roomCode, gameType }: GameChatProps) {
    const { user, firestore } = useFirebase();
    const [msg, setMsg] = useState('');
    const scrollRef = useRef<HTMLDivElement>(null);

    const chatRef = useMemoFirebase(() => {
        if (!firestore) return null;
        return collection(firestore, 'games', gameType, 'rooms', roomCode, 'chat');
    }, [firestore, roomCode, gameType]);

    const chatQuery = useMemoFirebase(() => {
        if (!chatRef) return null;
        return query(chatRef, orderBy('timestamp', 'asc'), limit(50));
    }, [chatRef]);

    const { data: messages } = useCollection(chatQuery);

    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollIntoView({ behavior: 'smooth' });
        }
    }, [messages]);

    const handleSend = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!msg.trim() || !user || !chatRef) return;

        await addDoc(chatRef, {
            text: msg.trim(),
            senderId: user.uid,
            senderName: user.displayName || 'Player',
            senderAvatar: user.photoURL,
            timestamp: serverTimestamp()
        });
        setMsg('');
    };

    return (
        <Sheet>
            <SheetTrigger asChild>
                <Button variant="outline" size="icon" className="fixed bottom-24 right-4 rounded-full h-14 w-14 shadow-2xl bg-primary text-primary-foreground border-none hover:bg-primary/90 z-40">
                    <MessageSquare className="h-6 w-6" />
                    {messages && messages.length > 0 && (
                        <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] font-black rounded-full h-5 w-5 flex items-center justify-center animate-bounce">
                            {messages.length}
                        </span>
                    )}
                </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-full sm:max-w-md p-0 flex flex-col bg-background">
                <SheetHeader className="p-4 border-b bg-muted/20">
                    <div className="flex items-center gap-3">
                        <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center">
                            <Zap className="h-5 w-5 text-primary" />
                        </div>
                        <div>
                            <SheetTitle className="text-left font-black italic tracking-tighter uppercase">Room Chat</SheetTitle>
                            <p className="text-[10px] text-muted-foreground uppercase font-bold">Lobby: {roomCode}</p>
                        </div>
                    </div>
                </SheetHeader>

                <ScrollArea className="flex-1 p-4">
                    <div className="space-y-4">
                        {messages?.map((m: any, i: number) => (
                            <div key={m.id} className={cn("flex flex-col gap-1", m.senderId === user?.uid ? "items-end" : "items-start")}>
                                <div className="flex items-center gap-2 mb-1">
                                    <span className="text-[10px] font-bold text-muted-foreground">{m.senderName}</span>
                                    <Avatar className="h-4 w-4">
                                        <AvatarImage src={m.senderAvatar} />
                                        <AvatarFallback>{m.senderName[0]}</AvatarFallback>
                                    </Avatar>
                                </div>
                                <div className={cn(
                                    "px-3 py-2 rounded-2xl text-sm max-w-[85%] shadow-sm",
                                    m.senderId === user?.uid ? "bg-primary text-primary-foreground rounded-tr-none" : "bg-muted rounded-tl-none"
                                )}>
                                    {m.text}
                                </div>
                            </div>
                        ))}
                        <div ref={scrollRef} />
                    </div>
                </ScrollArea>

                <div className="p-4 border-t bg-muted/10 pb-10">
                    <form onSubmit={handleSend} className="flex gap-2">
                        <Input 
                            value={msg}
                            onChange={(e) => setMsg(e.target.value)}
                            placeholder="Trash talk or strategy..."
                            className="rounded-full bg-background border-none focus-visible:ring-1"
                        />
                        <Button type="submit" size="icon" className="rounded-full shrink-0 shadow-lg">
                            <Send className="h-4 w-4" />
                        </Button>
                    </form>
                </div>
            </SheetContent>
        </Sheet>
    );
}
