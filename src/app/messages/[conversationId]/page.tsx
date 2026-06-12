'use client';

import React, { useState, useEffect, useRef, useMemo } from 'react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useCollection, useDoc, useFirebase, useMemoFirebase } from '@/firebase';
import { addDocumentNonBlocking } from '@/firebase/non-blocking-updates';
import { cn } from '@/lib/utils';
import { collection, doc, orderBy, query, serverTimestamp, updateDoc, increment, setDoc } from 'firebase/firestore';
import { format } from 'date-fns';
import { 
    ArrowLeft, 
    Send, 
    Search, 
    EllipsisVertical,
    Plus,
    X,
    Flag,
    Settings2,
    Zap,
    Loader2,
    Settings,
    Smile,
    Reply,
    CheckCheck,
    Check,
    Paperclip
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useToast } from '@/hooks/use-toast';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
    DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import {
    Sheet,
    SheetContent,
    SheetHeader,
    SheetTitle,
} from "@/components/ui/sheet";
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { ReportDialog } from '@/components/report-dialog';
import { useChatStore } from '@/lib/store';
import { CHAT_THEMES } from '@/lib/theme-config';
import { QuickReplyChips } from '@/components/QuickReplyChips';
import { audioManager } from '@/lib/audio-manager';
import { MediaPicker } from '@/components/MediaPicker';
import { uploadMedia } from '@/lib/media-upload';

type Message = {
    id: string;
    text?: string;
    senderId: string;
    timestamp: any;
    status?: 'sent' | 'read';
    mediaUrl?: string;
    mediaType?: 'image' | 'video';
    replyTo?: {
        id: string;
        text: string;
        userName: string;
    };
    reactions?: Record<string, number>;
};

export default function ConversationPage({ params }: { params: Promise<{ conversationId: string }> }) {
    const { conversationId } = React.use(params);
    const router = useRouter();
    const { toast } = useToast();
    const { firestore, user: currentUser } = useFirebase();
    const { activeThemeId } = useChatStore();
    const currentTheme = CHAT_THEMES[activeThemeId] || CHAT_THEMES.default;
    
    const [messageText, setMessageText] = useState('');
    const [isSearching, setIsSearching] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [isSettingsOpen, setIsSettingsOpen] = useState(false);
    const [showQuickReplies, setShowQuickReplies] = useState(false);
    const [isReportOpen, setIsReportOpen] = useState(false);
    const [isPickerOpen, setIsPickerOpen] = useState(false);
    const [replyingTo, setReplyingTo] = useState<Message | null>(null);

    const scrollAreaRef = useRef<HTMLDivElement>(null);
    const myId = currentUser?.uid || 'current';

    const convoDocRef = useMemoFirebase(() => (firestore && conversationId ? doc(firestore, 'chats', conversationId) : null), [firestore, conversationId]);
    const { data: convo, isLoading: isConvoLoading } = useDoc<any>(convoDocRef);
    
    const otherParticipantId = useMemo(() => convo?.participants?.find((p: any) => p !== myId), [convo, myId]);
    const otherParticipant = useMemo(() => convo?.participantDetails?.[otherParticipantId || ''], [convo, otherParticipantId]);

    const messagesQuery = useMemoFirebase(() => {
        if (!firestore || !conversationId) return null;
        return query(collection(firestore, 'chats', conversationId, 'messages'), orderBy('timestamp', 'asc'));
    }, [firestore, conversationId]);
    const { data: allMessages } = useCollection<Message>(messagesQuery);

    useEffect(() => {
        if (scrollAreaRef.current) {
            const viewport = scrollAreaRef.current.querySelector('[data-radix-scroll-area-viewport]');
            if (viewport) setTimeout(() => viewport.scrollTo({ top: viewport.scrollHeight, behavior: 'smooth' }), 100);
        }
    }, [allMessages?.length]);

    const handleSend = async (payload: Partial<Message>) => {
        if (!firestore || !currentUser || !conversationId) return;
        audioManager.vibrate(30);
        try {
            const msgRef = collection(firestore, 'chats', conversationId, 'messages');
            await addDocumentNonBlocking(msgRef, {
                ...payload,
                senderId: currentUser.uid,
                timestamp: serverTimestamp(),
                status: 'sent',
                replyTo: replyingTo ? { id: replyingTo.id, text: replyingTo.text?.substring(0, 50) || 'Media', userName: replyingTo.senderId === myId ? 'You' : (otherParticipant?.displayName || 'Member') } : null
            });
            await updateDoc(doc(firestore, 'chats', conversationId), { 
                lastMessage: payload.text || 'Shared Media', 
                lastMessageSender: currentUser.uid, 
                lastMessageTimestamp: serverTimestamp(), 
                unreadCount: increment(1) 
            });
            setMessageText('');
            setReplyingTo(null);
        } catch (e) { toast({ variant: 'destructive', title: "Signal Cut" }); }
    };

    const handleMediaReady = async (file: File, type: 'image' | 'video') => {
        if (!currentUser) return;
        toast({ title: "Uploading Media... 🌿" });
        try {
            const url = await uploadMedia(file, currentUser.uid, type, () => {});
            handleSend({ mediaUrl: url, mediaType: type });
        } catch (err) { toast({ variant: 'destructive', title: "Upload Failed" }); }
    };

    if (isConvoLoading) return <div className="h-full flex items-center justify-center"><Loader2 className="animate-spin text-primary opacity-20" /></div>;

    return (
        <div className={cn("fixed inset-x-0 bottom-0 top-16 container max-w-2xl mx-auto p-0 flex flex-col", currentTheme.container)}>
            <header className={cn("flex items-center gap-4 py-4 sticky top-0 z-50 px-4 shadow-sm", currentTheme.header)}>
                <Button variant="ghost" size="icon" onClick={() => router.back()}><ArrowLeft className={currentTheme.textMain}/></Button>
                <div className="flex-1 min-w-0" onClick={() => router.push(`/messages/${conversationId}/info`)} style={{ cursor: 'pointer' }}>
                    <h2 className={cn("font-bold text-lg truncate", currentTheme.textMain)}>{convo?.isGroup ? convo.groupName : otherParticipant?.displayName}</h2>
                </div>
                <Button variant="ghost" size="icon" onClick={() => setIsSettingsOpen(true)}><Settings className={cn("h-5 w-5", currentTheme.textMain)} /></Button>
            </header>

            <ScrollArea className="flex-1" ref={scrollAreaRef}>
                <div className="space-y-6 p-6 pb-12">
                    {allMessages?.map(msg => (
                        <div key={msg.id} className={cn("flex flex-col gap-1", msg.senderId === myId ? "items-end" : "items-start")}>
                            <div className={cn("rounded-[1.5rem] p-4 text-sm shadow-sm", msg.senderId === myId ? currentTheme.bubbleMe : currentTheme.bubbleThem)}>
                                {msg.mediaUrl && (
                                    <div className="mb-2 relative rounded-xl overflow-hidden aspect-square w-48 border bg-muted">
                                        {msg.mediaType === 'video' ? (
                                            <video src={msg.mediaUrl} className="w-full h-full object-cover" controls />
                                        ) : (
                                            <img src={msg.mediaUrl} alt="Shared media" className="w-full h-full object-cover" />
                                        )}
                                    </div>
                                )}
                                {msg.text && <p className="font-medium whitespace-pre-wrap">{msg.text}</p>}
                                <div className="flex justify-end mt-2 opacity-60 text-[8px] font-black uppercase">
                                    {msg.timestamp?.toDate ? format(msg.timestamp.toDate(), 'h:mm a') : '...'}
                                    {msg.senderId === myId && (msg.status === 'read' ? <CheckCheck className="h-3 w-3 ml-1 text-blue-400" /> : <Check className="h-3 w-3 ml-1" />)}
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </ScrollArea>

            <footer className={cn("border-t bg-background/95 backdrop-blur-md pb-8 transition-all", currentTheme.header)}>
                {replyingTo && (
                    <div className="p-3 bg-muted/50 border-b flex justify-between animate-in slide-in-from-bottom-2">
                        <p className="text-[10px] font-black uppercase opacity-40">Replying to {replyingTo.senderId === myId ? 'You' : otherParticipant?.displayName}</p>
                        <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => setReplyingTo(null)}><X className="h-3 w-3"/></Button>
                    </div>
                )}
                <div className="p-4 flex items-center gap-2 max-w-3xl mx-auto">
                    <Button type="button" variant="ghost" size="icon" className="rounded-full h-11 w-11 bg-muted/50" onClick={() => setIsPickerOpen(true)}><Paperclip className={currentTheme.textMain} /></Button>
                    <Input value={messageText} onChange={e => setMessageText(e.target.value)} onFocus={() => setShowQuickReplies(true)} placeholder="Message..." className={cn("rounded-full border-none h-11 bg-muted/50", currentTheme.textMain)} />
                    <Button type="submit" size="icon" className={cn("rounded-full h-11 w-11", currentTheme.button)} onClick={() => messageText.trim() && handleSend({ text: messageText })}><Send className="h-4 w-4 text-white"/></Button>
                </div>
            </footer>

            <MediaPicker isOpen={isPickerOpen} onClose={() => setIsPickerOpen(false)} onMediaReady={handleMediaReady} title="Share Transmission" />
            <ReportDialog isOpen={isReportOpen} onOpenChange={setIsReportOpen} reportedUserId={otherParticipantId || ''} reportedContentType="profile" />
        </div>
    );
}
