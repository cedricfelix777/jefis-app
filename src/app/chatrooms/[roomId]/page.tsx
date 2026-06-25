'use client';

import React, { useState, useEffect, useRef, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { useFirebase, useDoc, useCollection, useMemoFirebase, addDocumentNonBlocking } from '@/firebase';
import { doc, collection, query, orderBy, serverTimestamp, updateDoc, increment, Timestamp, onSnapshot, getDoc, setDoc } from 'firebase/firestore';
import { 
    ArrowLeft, 
    Users, 
    Clock, 
    Share2, 
    Send, 
    Image as ImageIcon, 
    Loader2, 
    Smile, 
    CornerDownRight, 
    MessageCircle,
    X,
    EllipsisVertical,
    AlertCircle,
    ShieldCheck,
    Check,
    Timer,
    Lock,
    Globe,
    UserCheck,
    ShieldAlert
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Card, CardContent } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { format, formatDistanceToNow } from 'date-fns';
import Image from 'next/image';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { audioManager } from '@/lib/audio-manager';

const EMOJI_REACTIONS = ["👍", "❤️", "😂", "😮", "🔥", "🙌", "💯"];

export default function ChatroomDetailPage({ params: paramsPromise }: { params: Promise<{ roomId: string }> }) {
    const { roomId } = React.use(paramsPromise);
    const { firestore, user, storage } = useFirebase();
    const router = useRouter();
    const { toast } = useToast();
    const scrollRef = useRef<HTMLDivElement>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const [msgText, setMsgText] = useState("");
    const [isUploading, setIsUploading] = useState(false);
    const [replyTo, setReplyTo] = useState<any>(null);
    const [imagePreview, setImagePreview] = useState<{ file: File; preview: string } | null>(null);
    const [imageCaption, setImageCaption] = useState("");
    const [progressPct, setProgressPct] = useState(0);

    const roomRef = useMemoFirebase(() => (firestore ? doc(firestore, 'chatrooms', roomId) : null), [firestore, roomId]);
    const { data: room, isLoading: roomLoading } = useDoc<any>(roomRef);

    // Permission Node State
    const [accessStatus, setAccessStatus] = useState<'checking' | 'authorized' | 'denied'>('checking');

    const isCreator = user?.uid === room?.creatorId;

    useEffect(() => {
        const verifyAccess = async () => {
            if (!room || !user) {
                if (!roomLoading) setAccessStatus('denied');
                return;
            }

            if (room.visibility === 'public' || isCreator) {
                setAccessStatus('authorized');
                return;
            }

            if (room.visibility === 'circle' && firestore) {
                // Check if current user is in creator's circle
                const followingRef = doc(firestore, 'users', room.creatorId, 'followers', user.uid);
                const followerRef = doc(firestore, 'users', room.creatorId, 'following', user.uid);
                const [followingSnap, followerSnap] = await Promise.all([getDoc(followingRef), getDoc(followerRef)]);
                
                if (followingSnap.exists() || followerSnap.exists()) {
                    setAccessStatus('authorized');
                } else {
                    setAccessStatus('denied');
                }
                return;
            }

            // Private rooms are accessible only if you have the direct link (knowing the roomId)
            // But we already found the room by ID, so for MVP we authorize link-knowledge
            setAccessStatus('authorized');
        };

        if (!roomLoading) verifyAccess();
    }, [room, user, isCreator, roomLoading, firestore]);

    const messagesRef = useMemoFirebase(() => (firestore ? collection(firestore, 'chatrooms', roomId, 'messages') : null), [firestore, roomId]);
    const messagesQuery = useMemoFirebase(() => {
        if (!messagesRef) return null;
        return query(messagesRef, orderBy('createdAt', 'asc'));
    }, [messagesRef]);

    const { data: messages } = useCollection<any>(messagesQuery);

    const isExpired = useMemo(() => {
        if (!room) return false;
        const expiresAt = room.expiresAt?.toDate ? room.expiresAt.toDate() : new Date(room.expiresAt);
        return Date.now() > expiresAt.getTime();
    }, [room]);

    useEffect(() => {
        if (!room || isExpired) return;
        const start = room.createdAt?.toDate ? room.createdAt.toDate().getTime() : Date.now();
        const end = room.expiresAt?.toDate ? room.expiresAt.toDate().getTime() : Date.now();
        const total = end - start;
        const updateProgress = () => {
            const elapsed = Date.now() - start;
            const pct = (elapsed / total) * 100;
            setProgressPct(Math.min(100, pct));
        };
        updateProgress();
        const interval = setInterval(updateProgress, 60000);
        return () => clearInterval(interval);
    }, [room, isExpired]);

    useEffect(() => {
        if (scrollRef.current) scrollRef.current.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    const handleSend = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!user || !firestore || isExpired) return;
        const text = imagePreview ? null : msgText.trim();
        if (!imagePreview && !text) return;

        setIsUploading(true);
        audioManager.vibrate(30);

        try {
            let mediaUrl = "";
            if (imagePreview) {
                const sRef = ref(storage!, `chatroom_media/${roomId}/${Date.now()}_${imagePreview.file.name}`);
                const res = await uploadBytes(sRef, imagePreview.file);
                mediaUrl = await getDownloadURL(res.ref);
            }

            await addDocumentNonBlocking(messagesRef!, {
                userId: user.uid,
                userName: user.displayName || "Member",
                userAvatar: user.photoURL || "",
                text,
                imageUrl: mediaUrl,
                caption: imagePreview ? imageCaption : null,
                replyTo: replyTo ? { id: replyTo.id, userName: replyTo.userName, text: replyTo.text?.substring(0, 50) || "Image" } : null,
                createdAt: serverTimestamp()
            });

            setMsgText("");
            setReplyTo(null);
            setImagePreview(null);
            setImageCaption("");
        } catch (e) { toast({ variant: 'destructive', title: "Signal Failure" }); }
        finally { setIsUploading(false); }
    };

    const handlePromoteToPublic = async () => {
        if (!isCreator || !roomRef) return;
        audioManager.vibrate(50);
        await updateDoc(roomRef, { visibility: 'public' });
        toast({ title: "Signal Broadcasted! 🌍", description: "This room is now visible in the Global Hub." });
    };

    const handleShare = () => {
        audioManager.vibrate(20);
        const url = window.location.href;
        navigator.clipboard.writeText(url);
        toast({ title: "Link Copied! 🔗" });
    };

    if (roomLoading || accessStatus === 'checking') return <div className="h-screen flex items-center justify-center bg-zinc-950"><Loader2 className="animate-spin text-green-600 h-10 w-10"/></div>;
    
    if (accessStatus === 'denied' || !room) {
        return (
            <div className="h-screen flex flex-col items-center justify-center bg-zinc-950 p-8 text-center space-y-8">
                <div className="h-24 w-24 bg-red-600/10 rounded-[2.5rem] flex items-center justify-center border-2 border-red-600/20 shadow-2xl">
                    <ShieldAlert className="h-12 w-12 text-red-600 animate-pulse" />
                </div>
                <div className="space-y-2">
                    <h2 className="text-4xl font-black italic uppercase tracking-tighter text-white">Restricted Coordinate</h2>
                    <p className="text-sm text-muted-foreground max-w-xs mx-auto italic">"This discussion node is restricted to the creator's social circle. Follow the creator to request access."</p>
                </div>
                <Button className="rounded-full px-10 h-14 bg-green-600 font-black uppercase italic shadow-xl" onClick={() => router.push('/chatrooms')}>Return to Hub</Button>
            </div>
        );
    }

    const expiryTime = room.expiresAt?.toDate ? room.expiresAt.toDate() : new Date(room.expiresAt);

    return (
        <div className="container max-w-4xl mx-auto p-0 flex flex-col h-full bg-muted/10 relative overflow-hidden">
            <header className="bg-background/95 backdrop-blur-md border-b sticky top-0 z-50 p-4 space-y-4">
                <div className="flex items-center gap-4">
                    <Button variant="ghost" size="icon" onClick={() => router.back()} className="rounded-full"><ArrowLeft /></Button>
                    <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                             <h1 className="text-xl font-black italic uppercase tracking-tighter truncate leading-tight">{room.heading}</h1>
                             {room.visibility !== 'public' && <div className="bg-muted p-1 rounded-full"><Lock className="h-3 w-3 opacity-40"/></div>}
                        </div>
                        <div className="flex items-center gap-3 text-[10px] font-black uppercase tracking-widest opacity-60">
                            <span className="flex items-center gap-1 text-green-600"><Users className="h-3 w-3"/> {room.participantCount} People</span>
                            <span className="flex items-center gap-1 text-red-500"><Clock className="h-3 w-3"/> Ends in {formatDistanceToNow(expiryTime)}</span>
                        </div>
                    </div>
                    <div className="flex gap-1">
                        {isCreator && room.visibility !== 'public' && (
                            <Button variant="ghost" size="icon" className="rounded-full h-10 w-10 text-blue-600 bg-blue-50" title="Make Public" onClick={handlePromoteToPublic}>
                                <Globe className="h-5 w-5" />
                            </Button>
                        )}
                        <Button variant="ghost" size="icon" className="rounded-full h-10 w-10" onClick={handleShare}><Share2 className="h-5 w-5"/></Button>
                    </div>
                </div>
            </header>

            {!isExpired && progressPct >= 75 && (
                <div className={cn("p-2 text-center text-[10px] font-black uppercase tracking-widest flex items-center justify-center gap-2 z-40", progressPct >= 90 ? "bg-red-600 text-white animate-pulse" : "bg-amber-500 text-white")}>
                    <Timer className="h-3 w-3" />
                    {progressPct >= 90 ? "Signal termination imminent (90% spent) 🚨" : "Warning: Session node 75% consumed. ⏳"}
                </div>
            )}

            {isExpired && (
                <div className="bg-red-600 text-white p-4 text-center space-y-4 z-40 animate-in slide-in-from-top duration-500">
                    <AlertCircle className="h-8 w-8 mx-auto" />
                    <div className="space-y-1">
                        <h2 className="text-2xl font-black italic uppercase tracking-tighter">Transmission Expired</h2>
                        <p className="text-xs font-bold uppercase opacity-80">This coordinate has completed its lifespan.</p>
                    </div>
                    <Button variant="secondary" className="rounded-full px-8 h-12 font-black uppercase" onClick={() => router.push('/chatrooms')}>Go to Hub</Button>
                </div>
            )}

            <ScrollArea className="flex-1 p-4 relative">
                <div className="space-y-8 pb-20">
                    <div className="text-center py-10 opacity-30 flex flex-col items-center gap-2">
                        <ShieldCheck className="h-10 w-10 text-green-600" />
                        <p className="text-[10px] font-black uppercase tracking-[0.3em]">Encrypted Signal Established</p>
                    </div>
                    {messages?.map(m => (
                        <MessageItem key={m.id} msg={m} isMe={user?.uid === m.userId} onReply={() => setReplyTo(m)} roomId={roomId} />
                    ))}
                    <div ref={scrollRef} />
                </div>
            </ScrollArea>

            {!isExpired && (
                <footer className="p-4 border-t sticky bottom-0 z-50 bg-background pb-10">
                    {replyTo && (
                        <div className="mb-3 p-3 bg-muted rounded-2xl flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <CornerDownRight className="h-4 w-4 text-green-600" />
                                <p className="text-xs font-bold truncate max-w-[200px]">{replyTo.userName}: {replyTo.text || "Image"}</p>
                            </div>
                            <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => setReplyTo(null)}><X className="h-3 w-3"/></Button>
                        </div>
                    )}
                    <form onSubmit={handleSend} className="flex items-center gap-2 max-w-3xl mx-auto">
                        <Button type="button" variant="ghost" size="icon" className="rounded-full h-11 w-11 shrink-0 bg-muted/50" onClick={() => fileInputRef.current?.click()}>
                            <ImageIcon className="h-5 w-5 text-green-600" />
                        </Button>
                        <input ref={fileInputRef} type="file" className="hidden" accept="image/*" onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) setImagePreview({ file, preview: URL.createObjectURL(file) });
                        }} />
                        <Input 
                            value={msgText} 
                            onChange={e => setMsgText(e.target.value)} 
                            placeholder="Establish transmission..." 
                            className="rounded-full border-none h-11 bg-muted/50 font-medium" 
                            disabled={isUploading}
                        />
                        <Button type="submit" size="icon" className="rounded-full h-11 w-11 shrink-0 shadow-lg bg-green-600 hover:bg-green-700" disabled={(!msgText.trim() && !imagePreview) || isUploading}>
                            {isUploading ? <Loader2 className="h-4 w-4 animate-spin text-white"/> : <Send className="h-4 w-4 text-white"/>}
                        </Button>
                    </form>
                </footer>
            )}
        </div>
    );
}

function MessageItem({ msg, isMe, onReply, roomId }: any) {
    return (
        <div className={cn("flex flex-col gap-2", isMe ? "items-end" : "items-start")}>
            <div className={cn("flex gap-3 max-w-[85%]", isMe && "flex-row-reverse")}>
                <Avatar className="h-9 w-9 shrink-0 border-2 border-green-500/10">
                    <AvatarImage src={msg.userAvatar} />
                    <AvatarFallback>{msg.userName[0]}</AvatarFallback>
                </Avatar>
                <div className={cn("flex flex-col gap-1", isMe ? "items-end" : "items-start")}>
                    <span className="text-[9px] font-black uppercase text-muted-foreground px-1">{msg.userName}</span>
                    <div className={cn("rounded-3xl p-4 shadow-sm", isMe ? "bg-green-600 text-white rounded-tr-none" : "bg-white text-foreground rounded-tl-none border")}>
                        {msg.imageUrl ? <Image src={msg.imageUrl} alt="Shared" width={240} height={135} className="rounded-xl object-cover mb-2" /> : <p className="text-sm font-medium">{msg.text}</p>}
                    </div>
                </div>
            </div>
        </div>
    );
}
