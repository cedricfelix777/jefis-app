'use client';

import React, { useState, useEffect, useRef, useMemo } from 'react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useCollection, useDoc, useFirebase, useMemoFirebase } from '@/firebase';
import { addDocumentNonBlocking } from '@/firebase/non-blocking-updates';
import { cn } from '@/lib/utils';
import { collection, doc, orderBy, query, serverTimestamp, updateDoc, arrayRemove, setDoc, increment } from 'firebase/firestore';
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
    Check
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

type Message = {
    id: string;
    text?: string;
    senderId: string;
    timestamp: any;
    status?: 'sent' | 'read';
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
    const [replyingTo, setReplyingTo] = useState<Message | null>(null);

    const scrollAreaRef = useRef<HTMLDivElement>(null);
    const autoReplySentRef = useRef<string | null>(null);

    const myId = currentUser?.uid || 'current';

    const convoDocRef = useMemoFirebase(() => (firestore && conversationId ? doc(firestore, 'chats', conversationId) : null), [firestore, conversationId]);
    const autoReplyRef = useMemoFirebase(() => (firestore && currentUser ? doc(firestore, 'users', currentUser.uid, 'settings', 'autoReply') : null), [firestore, currentUser]);

    const { data: convo, isLoading: isConvoLoading } = useDoc<any>(convoDocRef);
    const { data: autoReplySettings } = useDoc<any>(autoReplyRef);

    const otherParticipantId = useMemo(() => convo?.participants?.find((p: any) => p !== myId), [convo, myId]);
    const otherParticipant = useMemo(() => convo?.participantDetails?.[otherParticipantId || ''], [convo, otherParticipantId]);

    const messagesQuery = useMemoFirebase(() => {
        if (!firestore || !conversationId) return null;
        return query(collection(firestore, 'chats', conversationId, 'messages'), orderBy('timestamp', 'asc'));
    }, [firestore, conversationId]);
    
    const { data: allMessages, isLoading: isMessagesLoading } = useCollection<Message>(messagesQuery);

    const filteredMessages = useMemo(() => {
        if (!searchQuery.trim()) return allMessages || [];
        return allMessages?.filter(m => m.text?.toLowerCase().includes(searchQuery.toLowerCase())) || [];
    }, [allMessages, searchQuery]);

    // Update read status for incoming messages
    useEffect(() => {
        if (!firestore || !conversationId || !allMessages || !currentUser) return;
        
        const lastMsg = allMessages[allMessages.length - 1];
        if (lastMsg && lastMsg.senderId !== currentUser.uid && lastMsg.status !== 'read') {
            const batch = updateDoc(doc(firestore, 'chats', conversationId, 'messages', lastMsg.id), { status: 'read' });
            updateDoc(doc(firestore, 'chats', conversationId), { unreadCount: 0 });
        }
    }, [allMessages, conversationId, currentUser, firestore]);

    useEffect(() => {
        if (scrollAreaRef.current) {
            const viewport = scrollAreaRef.current.querySelector('[data-radix-scroll-area-viewport]');
            if (viewport) {
                setTimeout(() => {
                    viewport.scrollTo({ top: viewport.scrollHeight, behavior: 'smooth' });
                }, 100);
            }
        }
    }, [filteredMessages.length]);

    // Autonomous Response Protocol
    useEffect(() => {
        if (!allMessages || allMessages.length === 0 || !autoReplySettings?.enabled || !autoReplySettings?.message) return;
        
        const lastMessage = allMessages[allMessages.length - 1];
        if (lastMessage.senderId !== myId && lastMessage.id !== autoReplySentRef.current) {
            autoReplySentRef.current = lastMessage.id;
            setTimeout(() => {
                handleSend({ text: autoReplySettings.message });
            }, 1500);
        }
    }, [allMessages, autoReplySettings, myId]);

    const handleSend = async (payload: Partial<Message>) => {
        if (!firestore || !currentUser || !conversationId) return;
        
        audioManager.vibrate(30);
        const msgRef = collection(firestore, 'chats', conversationId, 'messages');
        const text = payload.text || '';
        
        try {
            const newMsg = {
                ...payload,
                senderId: currentUser.uid,
                timestamp: serverTimestamp(),
                status: 'sent',
                replyTo: replyingTo ? {
                    id: replyingTo.id,
                    text: replyingTo.text?.substring(0, 50) || 'Media',
                    userName: replyingTo.senderId === myId ? 'You' : (otherParticipant?.displayName || 'Member')
                } : null
            };

            await addDocumentNonBlocking(msgRef, newMsg);

            await updateDoc(doc(firestore, 'chats', conversationId), {
                lastMessage: text,
                lastMessageSender: currentUser.uid,
                lastMessageTimestamp: serverTimestamp(),
                unreadCount: increment(1)
            });

            setMessageText('');
            setReplyingTo(null);
            setShowQuickReplies(false);
        } catch (e) {
            toast({ variant: 'destructive', title: "Signal Cut", description: "Failed to broadcast message." });
        }
    };

    const handleReaction = async (messageId: string, emoji: string) => {
        if (!firestore || !conversationId) return;
        audioManager.vibrate(30);
        const msgRef = doc(firestore, 'chats', conversationId, 'messages', messageId);
        await updateDoc(msgRef, {
            [`reactions.${emoji}`]: increment(1)
        });
    };

    const handleToggleAutoReply = async (enabled: boolean) => {
        if (!autoReplyRef) return;
        await setDoc(autoReplyRef, { enabled }, { merge: true });
        toast({ title: enabled ? "Auto-Reply Armed 🤖" : "Auto-Reply Disarmed" });
    };

    const handleSaveAutoReplyMessage = async (msg: string) => {
        if (!autoReplyRef) return;
        await setDoc(autoReplyRef, { message: msg }, { merge: true });
    };

    if (isConvoLoading) return <div className="h-full flex items-center justify-center"><Loader2 className="animate-spin text-primary opacity-20" /></div>;

    return (
        <div className={cn("fixed inset-x-0 bottom-0 top-16 container max-w-2xl mx-auto p-0 flex flex-col z-0", currentTheme.container)}>
            <header className={cn("flex items-center gap-4 py-4 sticky top-0 z-50 px-4 shadow-sm", currentTheme.header)}>
                <Button variant="ghost" size="icon" onClick={() => router.back()} className="rounded-full shrink-0"><ArrowLeft className={currentTheme.textMain}/></Button>
                <div className="flex-1 min-w-0" onClick={() => router.push(`/messages/${conversationId}/info`)} style={{ cursor: 'pointer' }}>
                    <h2 className={cn("font-bold text-lg truncate leading-tight", currentTheme.textMain)}>
                        {convo?.isGroup ? convo.groupName : otherParticipant?.displayName}
                    </h2>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                    <Button variant="ghost" size="icon" onClick={() => setIsSettingsOpen(true)} className="rounded-full">
                        <Settings className={cn("h-5 w-5", currentTheme.textMain)} />
                    </Button>
                    <Button variant="ghost" size="icon" onClick={() => setIsSearching(!isSearching)}><Search className={cn("h-5 w-5", currentTheme.textMain)}/></Button>
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon"><EllipsisVertical className={cn("h-5 w-5", currentTheme.textMain)}/></Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-60 rounded-[1.5rem] p-2 shadow-2xl">
                            <DropdownMenuItem onClick={() => router.push(`/messages/${conversationId}/info`)} className="rounded-xl gap-2">
                                <Settings2 className="h-4 w-4" /> Info
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem onClick={() => setIsReportOpen(true)} className="rounded-xl gap-2 text-orange-600">
                                <Flag className="h-4 w-4" /> Report
                            </DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenu>
                </div>
            </header>

            {isSearching && (
                <div className="p-2 border-b bg-muted/30 animate-in slide-in-from-top-2 z-40">
                    <div className="relative max-w-md mx-auto">
                        <Input placeholder="Search messages..." value={searchQuery} onChange={e => setSearchQuery(e.target.value)} className="rounded-full h-10 pl-10 pr-10 border-none bg-background shadow-inner" autoFocus />
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Button variant="ghost" size="icon" className="absolute right-1 top-1/2 -translate-y-1/2 h-8 w-8 rounded-full" onClick={() => { setIsSearching(false); setSearchQuery(''); }}><X className="h-4 w-4" /></Button>
                    </div>
                </div>
            )}

            <ScrollArea className="flex-1 relative" ref={scrollAreaRef}>
                <div className="space-y-6 p-6 pb-12">
                    {filteredMessages.map(msg => (
                        <div key={msg.id} className={cn("flex flex-col gap-1 group", msg.senderId === myId ? "items-end" : "items-start")}>
                            <div className="flex items-end gap-2 max-w-[85%]">
                                {msg.senderId !== myId && (
                                    <Avatar className="h-6 w-6">
                                        <AvatarImage src={otherParticipant?.profilePictureUrl} />
                                        <AvatarFallback>{otherParticipant?.displayName?.[0]}</AvatarFallback>
                                    </Avatar>
                                )}
                                <div className={cn("rounded-[1.5rem] p-4 text-sm shadow-sm relative", 
                                    msg.senderId === myId ? cn(currentTheme.bubbleMe, "rounded-tr-none") : cn(currentTheme.bubbleThem, "rounded-tl-none"))}>
                                    {msg.replyTo && (
                                        <div className="mb-2 p-2 rounded-xl bg-black/5 border-l-4 border-primary text-[10px] italic">
                                            <p className="font-bold uppercase not-italic opacity-60 mb-0.5">{msg.replyTo.userName}</p>
                                            <p className="line-clamp-1">"{msg.replyTo.text}"</p>
                                        </div>
                                    )}
                                    <p className="leading-relaxed whitespace-pre-wrap font-medium">{msg.text}</p>
                                    <div className="flex items-center justify-end gap-1.5 mt-2 opacity-60">
                                        <span className="text-[8px] font-black uppercase">
                                            {msg.timestamp?.toDate ? format(msg.timestamp.toDate(), 'h:mm a') : '...'}
                                        </span>
                                        {msg.senderId === myId && (
                                            msg.status === 'read' ? <CheckCheck className="h-3 w-3 text-blue-400" /> : <Check className="h-3 w-3" />
                                        )}
                                    </div>

                                    {/* Reactions Display */}
                                    {msg.reactions && (
                                        <div className="absolute -bottom-2 -left-1 flex -space-x-1">
                                            {Object.entries(msg.reactions).map(([emoji, count]) => (
                                                <div key={emoji} className="bg-background rounded-full px-1.5 py-0.5 border shadow-sm text-[10px] flex items-center gap-1">
                                                    <span>{emoji}</span>
                                                    {count > 1 && <span className="font-bold">{count}</span>}
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>
                                
                                <div className="opacity-0 group-hover:opacity-100 transition-opacity flex flex-col gap-1">
                                    <Button variant="ghost" size="icon" className="h-8 w-8 rounded-full" onClick={() => setReplyingTo(msg)}>
                                        <Reply className="h-4 w-4" />
                                    </Button>
                                    <DropdownMenu>
                                        <DropdownMenuTrigger asChild>
                                            <Button variant="ghost" size="icon" className="h-8 w-8 rounded-full"><Smile className="h-4 w-4" /></Button>
                                        </DropdownMenuTrigger>
                                        <DropdownMenuContent side="right" className="flex gap-1 p-1 rounded-full bg-background border shadow-xl">
                                            {["👍", "❤️", "😂", "😮", "🔥"].map(emoji => (
                                                <DropdownMenuItem key={emoji} className="p-1 rounded-full cursor-pointer hover:bg-muted" onClick={() => handleReaction(msg.id, emoji)}>
                                                    {emoji}
                                                </DropdownMenuItem>
                                            ))}
                                        </DropdownMenuContent>
                                    </DropdownMenu>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </ScrollArea>

            <footer className={cn("border-t bg-background/95 backdrop-blur-md z-50 pb-8 transition-all", currentTheme.header)}>
                {replyingTo && (
                    <div className="p-3 bg-muted/50 border-b flex items-center justify-between animate-in slide-in-from-bottom-2">
                        <div className="flex items-center gap-3">
                            <Reply className="h-4 w-4 text-primary" />
                            <div className="text-[10px]">
                                <p className="font-black uppercase opacity-40">Replying to {replyingTo.senderId === myId ? 'You' : otherParticipant?.displayName}</p>
                                <p className="line-clamp-1 italic">"{replyingTo.text}"</p>
                            </div>
                        </div>
                        <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => setReplyingTo(null)}><X className="h-3 w-3"/></Button>
                    </div>
                )}
                
                <QuickReplyChips isVisible={showQuickReplies} onSelect={(text) => handleSend({ text })} />
                
                <div className="p-4">
                    <form onSubmit={e => { e.preventDefault(); if(messageText.trim()) handleSend({ text: messageText }); }} className="flex items-center gap-2 max-w-3xl mx-auto">
                        <Button type="button" variant="ghost" size="icon" className="rounded-full h-11 w-11 shrink-0 bg-muted/50"><Plus className={currentTheme.textMain} /></Button>
                        <Input value={messageText} onChange={e => setMessageText(e.target.value)} onFocus={() => setShowQuickReplies(true)} placeholder="Say something..." autoComplete="off" className={cn("rounded-full border-none h-11 bg-muted/50", currentTheme.textMain)} />
                        <Button type="submit" size="icon" className={cn("rounded-full h-11 w-11 shrink-0 shadow-lg", currentTheme.button)} disabled={!messageText.trim()}><Send className="h-4 w-4 text-white"/></Button>
                    </form>
                </div>
            </footer>

            <Sheet open={isSettingsOpen} onOpenChange={setIsSettingsOpen}>
                <SheetContent side="bottom" className="rounded-t-[2.5rem] border-none shadow-2xl pb-12">
                    <SheetHeader className="text-center p-6 border-b">
                        <SheetTitle className="text-2xl font-black italic uppercase tracking-tighter">Transmission Protocol</SheetTitle>
                    </SheetHeader>
                    <div className="p-8 space-y-8">
                        <div className="flex items-center justify-between p-4 bg-muted/30 rounded-2xl border border-dashed border-primary/20">
                            <div className="space-y-0.5">
                                <Label className="text-base font-black italic uppercase tracking-tighter">Armed Auto-Reply</Label>
                                <p className="text-[10px] font-bold text-muted-foreground uppercase opacity-60">Automated response to incoming signal.</p>
                            </div>
                            <Switch checked={autoReplySettings?.enabled || false} onCheckedChange={handleToggleAutoReply} />
                        </div>
                        {autoReplySettings?.enabled && (
                            <div className="space-y-3 animate-in slide-in-from-top-4">
                                <Label className="text-[10px] font-black uppercase tracking-widest opacity-60 ml-1">Response Payload</Label>
                                <Input defaultValue={autoReplySettings?.message || ''} onChange={e => handleSaveAutoReplyMessage(e.target.value)} placeholder="I'm busy right now! 🌿" className="h-14 rounded-2xl bg-muted/40 border-none shadow-inner font-bold" />
                            </div>
                        )}
                    </div>
                </SheetContent>
            </Sheet>

            <ReportDialog isOpen={isReportOpen} onOpenChange={setIsReportOpen} reportedUserId={otherParticipantId || ''} reportedContentType="profile" />
        </div>
    );
}