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
    Timer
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
    
    // Temporal Awareness State
    const [progressPct, setProgressPct] = useState(0);

    const roomRef = useMemoFirebase(() => (firestore ? doc(firestore, 'chatrooms', roomId) : null), [firestore, roomId]);
    const { data: room, isLoading: roomLoading } = useDoc<any>(roomRef);

    const messagesRef = useMemoFirebase(() => (firestore ? collection(firestore, 'chatrooms', roomId, 'messages') : null), [firestore, roomId]);
    const messagesQuery = useMemoFirebase(() => {
        if (!messagesRef) return null;
        return query(messagesRef, orderBy('createdAt', 'asc'));
    }, [messagesRef]);

    const { data: messages, isLoading: messagesLoading } = useCollection<any>(messagesQuery);

    const isExpired = useMemo(() => {
        if (!room) return false;
        const expiresAt = room.expiresAt?.toDate ? room.expiresAt.toDate() : new Date(room.expiresAt);
        return Date.now() > expiresAt.getTime();
    }, [room]);

    // Timer for real-time progress calculation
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
        const interval = setInterval(updateProgress, 60000); // Check every minute
        return () => clearInterval(interval);
    }, [room, isExpired]);

    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollIntoView({ behavior: 'smooth' });
        }
    }, [messages]);

    const validateMessage = (text: string) => {
        const emojiRegex = /\p{Extended_Pictographic}/u;
        if (emojiRegex.test(text)) {
            toast({ variant: 'destructive', title: "No emojis allowed", description: "Please type your message. Emojis are only for reactions! 🌿" });
            return false;
        }
        const urlRegex = /(https?:\/\/[^\s]+)/g;
        if (urlRegex.test(text)) {
            toast({ variant: 'destructive', title: "No links allowed", description: "Links are not allowed in this chat." });
            return false;
        }
        return true;
    };

    const handleSend = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!user || !firestore || isExpired) return;
        
        const isImagePost = !!imagePreview;
        const text = isImagePost ? null : msgText.trim();
        
        if (!isImagePost && !text) return;
        if (!isImagePost && !validateMessage(text!)) return;

        audioManager.vibrate(30);
        setIsUploading(true);

        try {
            let mediaUrl = "";
            if (isImagePost) {
                const sRef = ref(storage!, `chatroom_media/${roomId}/${Date.now()}_${imagePreview.file.name}`);
                const res = await uploadBytes(sRef, imagePreview.file);
                mediaUrl = await getDownloadURL(res.ref);
            }

            const msgData = {
                userId: user.uid,
                userName: user.displayName || "Member",
                userAvatar: user.photoURL || "",
                text: text,
                imageUrl: mediaUrl,
                caption: isImagePost ? imageCaption : null,
                replyTo: replyTo ? {
                    id: replyTo.id,
                    userName: replyTo.userName,
                    text: replyTo.text?.substring(0, 50) || "Image"
                } : null,
                createdAt: serverTimestamp()
            };

            await addDocumentNonBlocking(messagesRef!, msgData);
            
            if (replyTo && replyTo.userId !== user.uid) {
                const notifRef = collection(firestore, 'users', replyTo.userId, 'notifications');
                await addDocumentNonBlocking(notifRef, {
                    type: "reply",
                    roomId,
                    roomHeading: room.heading,
                    replierName: user.displayName,
                    replyText: text ? text.substring(0, 50) : "an image",
                    createdAt: serverTimestamp(),
                    read: false
                });
            }

            setMsgText("");
            setReplyTo(null);
            setImagePreview(null);
            setImageCaption("");
        } catch (e) {
            toast({ variant: 'destructive', title: "Failed to send message" });
        } finally {
            setIsUploading(false);
        }
    };

    const handleReaction = async (messageId: string, emoji: string) => {
        if (!user || !firestore || isExpired) return;
        audioManager.vibrate(20);
        const reactionRef = doc(firestore, 'chatrooms', roomId, 'messages', messageId, 'reactions', user.uid);
        await setDoc(reactionRef, { emoji, createdAt: serverTimestamp() });
    };

    const handleShare = () => {
        audioManager.vibrate(20);
        const url = window.location.origin + `/chatrooms/${roomId}`;
        navigator.clipboard.writeText(url);
        toast({ title: "Link Copied! 🔗", description: "Send this to friends to join the talk." });
    };

    if (roomLoading) return <div className="h-screen flex items-center justify-center"><Loader2 className="animate-spin text-green-600 h-10 w-10"/></div>;
    if (!room) return <div className="h-screen flex flex-col items-center justify-center gap-4"><AlertCircle className="h-10 w-10 text-destructive"/><p>This chat room is gone.</p><Button onClick={() => router.push('/chatrooms')}>Go Back</Button></div>;

    const expiryTime = room.expiresAt?.toDate ? room.expiresAt.toDate() : new Date(room.expiresAt);

    return (
        <div className="container max-w-4xl mx-auto p-0 flex flex-col h-full bg-muted/10 relative overflow-hidden">
            {/* Room Header */}
            <header className="bg-background/95 backdrop-blur-md border-b sticky top-0 z-50 p-4 space-y-4">
                <div className="flex items-center gap-4">
                    <Button variant="ghost" size="icon" onClick={() => router.back()} className="rounded-full"><ArrowLeft /></Button>
                    <div className="flex-1 min-w-0">
                        <h1 className="text-xl font-black italic uppercase tracking-tighter truncate leading-tight">{room.heading}</h1>
                        <div className="flex items-center gap-3 text-[10px] font-black uppercase tracking-widest opacity-60">
                            <span className="flex items-center gap-1"><Users className="h-3 w-3"/> {room.participantCount} People</span>
                            <span className="flex items-center gap-1 text-red-500"><Clock className="h-3 w-3"/> Ends in {formatDistanceToNow(expiryTime)}</span>
                        </div>
                    </div>
                    <Button variant="ghost" size="icon" className="rounded-full h-10 w-10" onClick={handleShare}><Share2 className="h-5 w-5"/></Button>
                </div>
                {room.imageUrl && (
                    <div className="h-32 w-full relative rounded-2xl overflow-hidden shadow-inner border">
                        <Image src={room.imageUrl} alt={room.heading} fill sizes="100vw" className="object-cover" />
                        <div className="absolute inset-0 bg-black/30 flex items-end p-3">
                             <p className="text-white text-[10px] font-bold italic truncate">"{room.imageCaption || 'Chat Photo'}"</p>
                        </div>
                    </div>
                )}
            </header>

            {/* Progress Notification Bar */}
            {!isExpired && progressPct >= 75 && (
                <div className={cn(
                    "p-2 text-center text-[10px] font-black uppercase tracking-widest flex items-center justify-center gap-2 z-40 animate-in slide-in-from-top-1",
                    progressPct >= 90 ? "bg-red-600 text-white animate-pulse" : "bg-amber-500 text-white"
                )}>
                    <Timer className="h-3 w-3" />
                    {progressPct >= 90 ? "Critical: 90% consumed. Signal fading fast! 🚨" : "Warning: 75% of session node used. ⏳"}
                </div>
            )}

            {/* Expired Banner */}
            {isExpired && (
                <div className="bg-red-600 text-white p-4 text-center space-y-4 z-40 animate-in slide-in-from-top duration-500">
                    <AlertCircle className="h-8 w-8 mx-auto" />
                    <div className="space-y-1">
                        <h2 className="text-2xl font-black italic uppercase tracking-tighter">Chat Closed</h2>
                        <p className="text-xs font-bold uppercase opacity-80">This session has completed its lifespan.</p>
                    </div>
                    <Button variant="secondary" className="rounded-full px-8 h-12 font-black uppercase" onClick={() => router.push('/chatrooms')}>Go to Hub</Button>
                </div>
            )}

            {/* Messages Area */}
            <ScrollArea className="flex-1 p-4 relative">
                <div className="space-y-8 pb-20">
                    <div className="text-center py-10 opacity-30 flex flex-col items-center gap-2">
                        <ShieldCheck className="h-10 w-10" />
                        <p className="text-[10px] font-black uppercase tracking-[0.3em]">Safe & Private Chat</p>
                    </div>
                    
                    {messages?.map(m => (
                        <MessageItem 
                            key={m.id} 
                            msg={m} 
                            isMe={user?.uid === m.userId} 
                            onReply={() => setReplyTo(m)} 
                            onReact={(e) => handleReaction(m.id, e)}
                            roomId={roomId}
                        />
                    ))}
                    <div ref={scrollRef} />
                </div>
            </ScrollArea>

            {/* Message Input */}
            {!isExpired && (
                <footer className="p-4 border-t sticky bottom-0 z-50 bg-background pb-10">
                    {replyTo && (
                        <div className="mb-3 p-3 bg-muted rounded-2xl flex items-center justify-between animate-in slide-in-from-bottom-2">
                            <div className="flex items-center gap-2">
                                <CornerDownRight className="h-4 w-4 text-green-600" />
                                <div className="text-xs">
                                    <span className="font-black uppercase opacity-40">Replying to</span>
                                    <p className="font-bold truncate max-w-[200px]">{replyTo.userName}: {replyTo.text || "Image"}</p>
                                </div>
                            </div>
                            <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => setReplyTo(null)}><X className="h-3 w-3"/></Button>
                        </div>
                    )}
                    
                    {imagePreview && (
                        <div className="mb-3 relative rounded-2xl overflow-hidden border-2 border-green-600 animate-in zoom-in">
                            <Image src={imagePreview.preview} alt="Preview" width={400} height={200} className="w-full h-32 object-cover" />
                            <div className="absolute inset-0 bg-black/40 p-4 flex flex-col justify-between">
                                <Button variant="destructive" size="icon" className="h-8 w-8 rounded-full ml-auto" onClick={() => { URL.revokeObjectURL(imagePreview.preview); setImagePreview(null); }}><X className="h-4 w-4"/></Button>
                                <Input 
                                    placeholder="Add a caption..." 
                                    className="h-10 bg-white/90 border-none rounded-xl text-black" 
                                    value={imageCaption}
                                    onChange={e => setImageCaption(e.target.value.substring(0, 150))}
                                />
                            </div>
                        </div>
                    )}

                    <form onSubmit={handleSend} className="flex items-center gap-2 max-w-3xl mx-auto">
                        <Button 
                            type="button" 
                            variant="ghost" 
                            size="icon" 
                            className="rounded-full h-11 w-11 shrink-0 bg-muted/50"
                            onClick={() => fileInputRef.current?.click()}
                        >
                            <ImageIcon className="h-5 w-5 text-green-600" />
                        </Button>
                        <input 
                            ref={fileInputRef} 
                            type="file" 
                            className="hidden" 
                            accept="image/*" 
                            onChange={(e) => {
                                const file = e.target.files?.[0];
                                if (file) setImagePreview({ file, preview: URL.createObjectURL(file) });
                            }} 
                        />
                        
                        <Input 
                            value={msgText} 
                            onChange={e => setMsgText(e.target.value)} 
                            placeholder={imagePreview ? "Press send to share photo" : "Type here (no emojis)..."} 
                            className="rounded-full border-none h-11 focus-visible:ring-1 bg-muted/50 font-medium" 
                            disabled={isUploading || !!imagePreview}
                        />
                        
                        <Button 
                            type="submit" 
                            size="icon" 
                            className="rounded-full h-11 w-11 shrink-0 shadow-lg bg-green-600 hover:bg-green-700"
                            disabled={(!msgText.trim() && !imagePreview) || isUploading}
                        >
                            {isUploading ? <Loader2 className="h-4 w-4 animate-spin text-white"/> : <Send className="h-4 w-4 text-white"/>}
                        </Button>
                    </form>
                </footer>
            )}
        </div>
    );
}

function MessageItem({ msg, isMe, onReply, onReact, roomId }: any) {
    const { firestore } = useFirebase();
    const reactionsQuery = useMemoFirebase(() => {
        if (!firestore) return null;
        return collection(firestore, 'chatrooms', roomId, 'messages', msg.id, 'reactions');
    }, [firestore, roomId, msg.id]);
    
    const { data: reactions } = useCollection(reactionsQuery);
    
    const groupedReactions = useMemo(() => {
        if (!reactions) return {};
        const groups: any = {};
        reactions.forEach((r: any) => {
            groups[r.emoji] = (groups[r.emoji] || 0) + 1;
        });
        return groups;
    }, [reactions]);

    return (
        <div className={cn("flex flex-col gap-2", isMe ? "items-end" : "items-start")}>
            <div className={cn("flex gap-3 max-w-[85%]", isMe && "flex-row-reverse")}>
                <Avatar className="h-9 w-9 shrink-0 border-2 border-green-500/10 shadow-sm">
                    <AvatarImage src={msg.userAvatar} />
                    <AvatarFallback>{msg.userName[0]}</AvatarFallback>
                </Avatar>
                <div className={cn("flex flex-col gap-1", isMe ? "items-end" : "items-start")}>
                    <div className="flex items-center gap-2 px-1">
                        <span className="text-[10px] font-black uppercase text-muted-foreground">{msg.userName}</span>
                        <span className="text-[8px] font-bold opacity-30">{msg.createdAt?.toDate ? format(msg.createdAt.toDate(), 'h:mm a') : '...'}</span>
                    </div>

                    <div className={cn(
                        "rounded-3xl p-4 shadow-sm relative overflow-hidden transition-all duration-300",
                        isMe ? "bg-green-600 text-white rounded-tr-none" : "bg-white text-foreground rounded-tl-none border"
                    )}>
                        {msg.replyTo && (
                            <div className={cn("mb-2 p-2 rounded-xl text-[10px] font-bold border-l-4", isMe ? "bg-black/10 border-white/40" : "bg-muted border-green-50")}>
                                <p className="opacity-60 uppercase mb-0.5">Replied to {msg.replyTo.userName}</p>
                                <p className="truncate line-clamp-1 italic">"{msg.replyTo.text}"</p>
                            </div>
                        )}
                        
                        {msg.imageUrl ? (
                            <div className="space-y-2">
                                <div className="relative aspect-video w-[240px] rounded-xl overflow-hidden shadow-inner">
                                    <Image src={msg.imageUrl} alt="Shared content" fill sizes="240px" className="object-cover" />
                                </div>
                                {msg.caption && <p className="text-xs font-medium italic">"{msg.caption}"</p>}
                            </div>
                        ) : (
                            <p className="text-sm font-medium leading-relaxed">{msg.text}</p>
                        )}
                    </div>

                    <div className="flex items-center gap-1 mt-1">
                        <div className="flex -space-x-1">
                            {Object.entries(groupedReactions).map(([emoji, count]: any) => (
                                <div key={emoji} className="bg-background border rounded-full px-1.5 py-0.5 text-[10px] flex items-center gap-1 shadow-sm animate-in zoom-in">
                                    <span>{emoji}</span>
                                    <span className="font-black">{count}</span>
                                </div>
                            ))}
                        </div>
                        
                        <div className="flex gap-1">
                            <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                    <Button variant="ghost" size="icon" className="h-6 w-6 rounded-full opacity-40 hover:opacity-100"><Smile className="h-3 w-3"/></Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="start" className="flex gap-1 p-1 rounded-full shadow-2xl border-none bg-background/95 backdrop-blur-md">
                                    {EMOJI_REACTIONS.map(emoji => (
                                        <DropdownMenuItem key={emoji} onClick={() => onReact(emoji)} className="p-2 cursor-pointer hover:bg-muted rounded-full transition-transform active:scale-125">
                                            {emoji}
                                        </DropdownMenuItem>
                                    ))}
                                </DropdownMenuContent>
                            </DropdownMenu>
                            <Button variant="ghost" size="icon" className="h-6 w-6 rounded-full opacity-40 hover:opacity-100" onClick={onReply}><MessageCircle className="h-3 w-3"/></Button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
