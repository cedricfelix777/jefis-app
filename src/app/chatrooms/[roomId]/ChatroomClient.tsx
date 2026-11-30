"use client";

import React, { useState, useEffect, useRef, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { useFirebase, useDoc, useCollection, useMemoFirebase, addDocumentNonBlocking } from '@/firebase';
import { doc, collection, query, orderBy, serverTimestamp, updateDoc, increment, Timestamp, getDoc } from 'firebase/firestore';
import { 
    ArrowLeft, 
    Users, 
    Clock, 
    Share2, 
    Send, 
    Image as ImageIcon, 
    Loader2, 
    ShieldCheck,
    Globe,
    Lock,
    ShieldAlert,
    Timer,
    X
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { formatDistanceToNow } from 'date-fns';
import Image from 'next/image';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { audioManager } from '@/lib/audio-manager';

export function ChatroomClient({ params }: { params: { roomId: string } }) {
    const { roomId } = params;
    const { firestore, user, storage } = useFirebase() || {};
    const router = useRouter();
    const { toast } = useToast();
    const scrollRef = useRef<HTMLDivElement>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const [msgText, setMsgText] = useState("");
    const [isUploading, setIsUploading] = useState(false);
    const [imagePreview, setImagePreview] = useState<{ file: File; preview: string } | null>(null);

    const roomRef = useMemoFirebase(() => (firestore ? doc(firestore, 'chatrooms', roomId) : null), [firestore, roomId]);
    const { data: room, isLoading: roomLoading } = useDoc<any>(roomRef);

    const [accessStatus, setAccessStatus] = useState<'checking' | 'authorized' | 'denied'>('checking');
    const isCreator = user?.uid === room?.creatorId;

    useEffect(() => {
        if (!room || !user || !firestore) {
            if (!roomLoading) setAccessStatus('denied');
            return;
        }
        setAccessStatus('authorized');
    }, [room, user, roomLoading, firestore]);

    const messagesRef = useMemoFirebase(() => (firestore ? collection(firestore, 'chatrooms', roomId, 'messages') : null), [firestore, roomId]);
    const messagesQuery = useMemoFirebase(() => {
        if (!messagesRef) return null;
        return query(messagesRef, orderBy('createdAt', 'asc'));
    }, [messagesRef]);

    const { data: messages } = useCollection<any>(messagesQuery);

    const handleSend = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!user || !firestore || !messagesRef || !msgText.trim()) return;

        setIsUploading(true);
        audioManager.vibrate(30);

        try {
            await addDocumentNonBlocking(messagesRef, {
                userId: user.uid,
                userName: user.displayName || "Member",
                userAvatar: user.photoURL || "",
                text: msgText.trim(),
                createdAt: serverTimestamp()
            });
            setMsgText("");
        } catch (e) { toast({ variant: 'destructive', title: "Signal Failure" }); }
        finally { setIsUploading(false); }
    };

    if (roomLoading || accessStatus === 'checking') return <div className="h-screen flex items-center justify-center bg-zinc-950"><Loader2 className="animate-spin text-green-600 h-10 w-10"/></div>;
    
    if (accessStatus === 'denied' || !room) {
        return <div className="h-screen flex items-center justify-center bg-zinc-950 p-8 text-center"><Button onClick={() => router.push('/chatrooms')}>Return to Hub</Button></div>;
    }

    return (
        <div className="container max-w-4xl mx-auto p-0 flex flex-col h-full bg-muted/10 relative overflow-hidden">
            <header className="bg-background/95 backdrop-blur-md border-b sticky top-0 z-50 p-4">
                <div className="flex items-center gap-4">
                    <Button variant="ghost" size="icon" onClick={() => router.back()} className="rounded-full"><ArrowLeft /></Button>
                    <h1 className="text-xl font-black italic uppercase tracking-tighter truncate leading-tight flex-1">{room.heading}</h1>
                </div>
            </header>

            <ScrollArea className="flex-1 p-4">
                <div className="space-y-8 pb-20">
                    {messages?.map(m => (
                        <div key={m.id} className={cn("flex flex-col gap-2", user?.uid === m.userId ? "items-end" : "items-start")}>
                            <div className={cn("flex gap-3 max-w-[85%]", user?.uid === m.userId && "flex-row-reverse")}>
                                <Avatar className="h-9 w-9 border-2 border-green-500/10">
                                    <AvatarImage src={m.userAvatar} />
                                    <AvatarFallback>{m.userName[0]}</AvatarFallback>
                                </Avatar>
                                <div className={cn("rounded-3xl p-4 shadow-sm", user?.uid === m.userId ? "bg-green-600 text-white rounded-tr-none" : "bg-white border rounded-tl-none")}>
                                    <p className="text-sm font-medium">{m.text}</p>
                                </div>
                            </div>
                        </div>
                    ))}
                    <div ref={scrollRef} />
                </div>
            </ScrollArea>

            <footer className="p-4 border-t sticky bottom-0 z-50 bg-background pb-10">
                <form onSubmit={handleSend} className="flex items-center gap-2 max-w-3xl mx-auto">
                    <Input 
                        value={msgText} 
                        onChange={e => setMsgText(e.target.value)} 
                        placeholder="Establish transmission..." 
                        className="rounded-full border-none h-11 bg-muted/50 font-medium" 
                        disabled={isUploading}
                    />
                    <Button type="submit" size="icon" className="rounded-full h-11 w-11 shrink-0 bg-green-600" disabled={!msgText.trim() || isUploading}>
                        {isUploading ? <Loader2 className="h-4 w-4 animate-spin text-white"/> : <Send className="h-4 w-4 text-white"/>}
                    </Button>
                </form>
            </footer>
        </div>
    );
}
