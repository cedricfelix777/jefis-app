
'use client';

import React, { useState, useEffect, useRef, useMemo } from 'react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useCollection, useDoc, useFirebase, useMemoFirebase } from '@/firebase';
import { addDocumentNonBlocking } from '@/firebase/non-blocking-updates';
import { cn } from '@/lib/utils';
import { collection, doc, orderBy, query, serverTimestamp, updateDoc, arrayRemove, setDoc } from 'firebase/firestore';
import { format } from 'date-fns';
import { 
    ArrowLeft, 
    Send, 
    Search, 
    EllipsisVertical,
    Plus,
    MapPin,
    ImageIcon,
    FileText,
    User,
    BarChart3,
    Grid3X3,
    Mic,
    X,
    Palette,
    Flag,
    Trash2,
    Settings2,
    Camera,
    Zap,
    Users,
    LogOut,
    ShieldAlert,
    Briefcase,
    Calendar,
    Wallet,
    FileEdit,
    CheckCircle2,
    Loader2,
    Settings
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useToast } from '@/hooks/use-toast';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
    DropdownMenuSeparator,
    DropdownMenuLabel,
} from "@/components/ui/dropdown-menu";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from "@/Dialog";
import {
    Sheet,
    SheetContent,
    SheetHeader,
    SheetTitle,
    SheetDescription,
} from "@/components/ui/sheet";
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { ReportDialog } from '@/components/report-dialog';
import { useChatStore } from '@/lib/store';
import { CHAT_THEMES } from '@/lib/theme-config';
import { ProfessionalToolbox } from '@/components/professional-toolbox/toolbox-sheet';
import { QuickReplyChips } from '@/components/QuickReplyChips';

type Message = {
    id: string;
    text?: string;
    senderId: string;
    timestamp: any;
    type: 'text' | 'location' | 'media' | 'document' | 'contact' | 'audio' | 'poll' | 'table';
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
    const [isPlusMenuOpen, setIsPlusMenuOpen] = useState(false);
    const [isToolboxOpen, setIsToolboxOpen] = useState(false);
    const [isSettingsOpen, setIsSettingsOpen] = useState(false);
    const [showQuickReplies, setShowQuickReplies] = useState(false);
    
    const [isReportOpen, setIsReportOpen] = useState(false);
    const [isMembersOpen, setIsMembersOpen] = useState(false);
    const [isClearConfirmOpen, setIsClearConfirmOpen] = useState(false);

    const scrollAreaRef = useRef<HTMLDivElement>(null);
    const autoReplySentRef = useRef<string | null>(null);

    const myId = currentUser?.uid || 'current';

    const convoDocRef = useMemoFirebase(() => {
        if (!firestore || !conversationId) return null;
        return doc(firestore, 'chats', conversationId);
    }, [firestore, conversationId]);

    const autoReplyRef = useMemoFirebase(() => {
        if (!firestore || !currentUser) return null;
        return doc(firestore, 'users', currentUser.uid, 'settings', 'autoReply');
    }, [firestore, currentUser]);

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

    // Enhanced Auto-scroll logic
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
                handleSend({ type: 'text', text: autoReplySettings.message });
                toast({ title: "Auto-reply Sent 🤖", description: "Protocol executed successfully." });
            }, 1500);
        }
    }, [allMessages, autoReplySettings, myId]);

    const handleSend = async (payload: Partial<Message>) => {
        if (!firestore || !currentUser || !conversationId) return;
        
        const msgRef = collection(firestore, 'chats', conversationId, 'messages');
        const text = payload.text || '';
        
        try {
            await addDocumentNonBlocking(msgRef, {
                ...payload,
                senderId: currentUser.uid,
                timestamp: serverTimestamp(),
            });

            await updateDoc(doc(firestore, 'chats', conversationId), {
                lastMessage: text,
                lastMessageSender: currentUser.uid,
                lastMessageTimestamp: serverTimestamp()
            });

            if (otherParticipantId && !convo?.isGroup) {
                fetch('/api/send-notification', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        receiverId: otherParticipantId,
                        title: currentUser.displayName || "New Message",
                        body: text.substring(0, 100) || "Shared media 🌿",
                        data: { conversationId, type: 'chat' }
                    })
                }).catch(e => console.warn("Background notification trigger suppressed:", e));
            }

            setMessageText('');
            setShowQuickReplies(false);
        } catch (e) {
            toast({ variant: 'destructive', title: "Signal Cut", description: "Failed to broadcast message." });
        }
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

    const handleLeaveGroup = async () => {
        if (!convoDocRef || !currentUser) return;
        try {
            await updateDoc(convoDocRef, {
                participants: arrayRemove(currentUser.uid)
            });
            toast({ title: "Node Disconnected", description: "You have exited the group." });
            router.push('/messages');
        } catch (e) {
            toast({ variant: 'destructive', title: "Execution failed" });
        }
    };

    if (isConvoLoading) {
        return (
            <div className="h-full flex flex-col items-center justify-center bg-background gap-4">
                <Loader2 className="h-10 w-10 animate-spin text-primary opacity-20" />
                <p className="text-[10px] font-black uppercase tracking-[0.3em] opacity-40">Syncing Private Link</p>
            </div>
        );
    }

    return (
        <div className={cn("fixed inset-x-0 bottom-0 top-16 container max-w-2xl mx-auto p-0 flex flex-col z-0 transition-all duration-700", currentTheme.container)}>
            {/* Header */}
            <header className={cn("flex items-center gap-4 py-4 sticky top-0 z-50 px-4 transition-all duration-500", currentTheme.header)}>
                <Button variant="ghost" size="icon" onClick={() => router.back()} className="rounded-full shrink-0"><ArrowLeft className={currentTheme.textMain}/></Button>
                <div className="flex-1 min-w-0" onClick={() => router.push(`/messages/${conversationId}/info`)} style={{ cursor: 'pointer' }}>
                    <h2 className={cn("font-bold text-lg truncate leading-tight", currentTheme.textMain)}>
                        {convo?.isGroup ? convo.groupName : otherParticipant?.displayName}
                    </h2>
                    <div className="flex items-center gap-2">
                        <div className="h-2 w-2 rounded-full bg-green-500 animate-pulse" />
                        <p className="text-[10px] uppercase font-black text-muted-foreground tracking-widest">Active Node</p>
                    </div>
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
                            <DropdownMenuLabel className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Context Options</DropdownMenuLabel>
                            <DropdownMenuItem onClick={() => router.push(`/messages/${conversationId}/info`)} className="rounded-xl gap-2">
                                <Settings2 className="h-4 w-4" /> Info & Shared Files
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem onClick={() => setIsReportOpen(true)} className="rounded-xl gap-2">
                                <Flag className="h-4 w-4 text-orange-600" /> Report
                            </DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenu>
                </div>
            </header>

            {/* Search Bar Overlay */}
            {isSearching && (
                <div className="p-2 border-b bg-muted/30 animate-in slide-in-from-top-2 z-40">
                    <div className="relative max-w-md mx-auto">
                         <Input 
                            placeholder="Search messages..." 
                            value={searchQuery} 
                            onChange={e => setSearchQuery(e.target.value)} 
                            className="rounded-full h-10 pl-10 pr-10 border-none bg-background shadow-inner" 
                            autoFocus 
                        />
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Button variant="ghost" size="icon" className="absolute right-1 top-1/2 -translate-y-1/2 h-8 w-8 rounded-full" onClick={() => { setIsSearching(false); setSearchQuery(''); }}>
                            <X className="h-4 w-4" />
                        </Button>
                    </div>
                </div>
            )}

            {/* Messages Scroll Area */}
            <ScrollArea className="flex-1 relative" ref={scrollAreaRef}>
                <div className="space-y-6 p-6 pb-12">
                    <div className="text-center py-6 opacity-30 flex flex-col items-center gap-2">
                        <ShieldAlert className="h-10 w-10 text-primary" />
                        <p className="text-[9px] font-black uppercase tracking-[0.3em]">Identity Link Established</p>
                    </div>

                    {isMessagesLoading ? (
                        <div className="flex justify-center py-10"><Loader2 className="h-6 w-6 animate-spin opacity-20"/></div>
                    ) : filteredMessages.length > 0 ? (
                        filteredMessages.map(msg => (
                            <div key={msg.id} className={cn("flex flex-col gap-1", msg.senderId === myId ? "items-end" : "items-start animate-in slide-in-from-left-2")}>
                                <div className={cn("rounded-[1.5rem] p-4 text-sm max-w-[85%] shadow-sm relative transition-all duration-300", 
                                    msg.senderId === myId ? cn(currentTheme.bubbleMe, "rounded-tr-none") : cn(currentTheme.bubbleThem, "rounded-tl-none"))}>
                                    <p className="leading-relaxed whitespace-pre-wrap font-medium">{msg.text}</p>
                                    <span className="text-[8px] font-black uppercase opacity-60 flex justify-end mt-2">
                                        {msg.timestamp?.toDate ? format(msg.timestamp.toDate(), 'h:mm a') : '...'}
                                    </span>
                                </div>
                            </div>
                        ))
                    ) : (
                        <div className="py-20 text-center flex flex-col items-center gap-4 opacity-20 grayscale">
                             <MessagesSquare className="h-12 w-12" />
                             <p className="text-sm font-black italic uppercase tracking-tighter">No past transmissions found.</p>
                        </div>
                    )}
                </div>
            </ScrollArea>

            {/* Quick Replies & Footer */}
            <footer className={cn("border-t bg-background/95 backdrop-blur-md z-50 pb-8 transition-all duration-500", currentTheme.header)}>
                <QuickReplyChips 
                    isVisible={showQuickReplies} 
                    onSelect={(text) => handleSend({ type: 'text', text })} 
                />
                
                <div className="p-4">
                    <form onSubmit={e => { e.preventDefault(); if(messageText.trim()) handleSend({ type: 'text', text: messageText }); }} className="flex items-center gap-2 max-w-3xl mx-auto">
                        <DropdownMenu open={isPlusMenuOpen} onOpenChange={setIsPlusMenuOpen}>
                            <DropdownMenuTrigger asChild>
                                <Button type="button" variant="ghost" size="icon" className={cn("rounded-full transition-transform h-11 w-11 shrink-0 bg-muted/50", isPlusMenuOpen && "rotate-45")}><Plus className={currentTheme.textMain} /></Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent side="top" align="start" className="grid grid-cols-4 gap-2 p-4 w-[300px] rounded-[2rem] mb-2 shadow-2xl">
                                <AttachmentBtn icon={<ImageIcon/>} label="Media" color="bg-purple-500" />
                                <AttachmentBtn icon={<FileText/>} label="Docs" color="bg-blue-500" />
                                <AttachmentBtn icon={<MapPin/>} label="Map" color="bg-green-500" />
                                <AttachmentBtn icon={<Mic/>} label="Voice" color="bg-red-500" />
                            </DropdownMenuContent>
                        </DropdownMenu>
                        
                        <Input 
                            value={messageText} 
                            onChange={e => setMessageText(e.target.value)} 
                            onFocus={() => setShowQuickReplies(true)}
                            placeholder="Say something..." 
                            autoComplete="off"
                            className={cn("rounded-full border-none h-11 focus-visible:ring-1 transition-all bg-muted/50", currentTheme.textMain)} 
                        />
                        
                        <Button type="submit" size="icon" className={cn("rounded-full h-11 w-11 shrink-0 shadow-lg", currentTheme.button)} disabled={!messageText.trim()}>
                            <Send className="h-4 w-4 text-white"/>
                        </Button>
                    </form>
                </div>
            </footer>

            {/* Auto-Reply Settings Sheet */}
            <Sheet open={isSettingsOpen} onOpenChange={setIsSettingsOpen}>
                <SheetContent side="bottom" className="rounded-t-[2.5rem] border-none shadow-2xl pb-12">
                    <SheetHeader className="text-center p-6 border-b">
                        <div className="h-12 w-12 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto mb-2 text-primary shadow-inner">
                            <Zap className="h-6 w-6" />
                        </div>
                        <SheetTitle className="text-2xl font-black italic uppercase tracking-tighter">Transmission Protocol</SheetTitle>
                        <SheetDescription className="font-medium italic">Configure automated response logic.</SheetDescription>
                    </SheetHeader>
                    
                    <div className="p-8 space-y-8">
                        <div className="flex items-center justify-between p-4 bg-muted/30 rounded-2xl border border-dashed border-primary/20">
                            <div className="space-y-0.5">
                                <Label className="text-base font-black italic uppercase tracking-tighter">Armed Auto-Reply</Label>
                                <p className="text-[10px] font-bold text-muted-foreground uppercase opacity-60">Automated response to incoming signal.</p>
                            </div>
                            <Switch 
                                checked={autoReplySettings?.enabled || false} 
                                onCheckedChange={handleToggleAutoReply} 
                            />
                        </div>

                        {autoReplySettings?.enabled && (
                            <div className="space-y-3 animate-in slide-in-from-top-4">
                                <Label className="text-[10px] font-black uppercase tracking-widest opacity-60 ml-1">Response Payload</Label>
                                <div className="relative">
                                    <Input 
                                        defaultValue={autoReplySettings?.message || ''} 
                                        onChange={e => handleSaveAutoReplyMessage(e.target.value)} 
                                        placeholder="I'm busy right now, I'll get back to you! 🌿" 
                                        className="h-14 rounded-2xl bg-muted/40 border-none shadow-inner font-bold pr-12" 
                                    />
                                    <Zap className="absolute right-4 top-1/2 -translate-y-1/2 h-4 w-4 text-primary animate-pulse" />
                                </div>
                                <p className="text-[9px] font-medium italic text-muted-foreground px-1">"The message will be sent after a 1.5s verification delay."</p>
                            </div>
                        )}
                    </div>
                </SheetContent>
            </Sheet>

            <ReportDialog isOpen={isReportOpen} onOpenChange={setIsReportOpen} reportedUserId={otherParticipantId || ''} reportedContentType="profile" />
        </div>
    );
}

function AttachmentBtn({ icon, label, color }: any) {
    return (
        <button className="flex flex-col items-center gap-2 group p-2 hover:bg-muted rounded-2xl transition-colors">
            <div className={cn("h-12 w-12 rounded-2xl flex items-center justify-center text-white shadow-md transition-transform group-hover:scale-110", color)}>{icon}</div>
            <span className="text-[9px] font-black uppercase text-muted-foreground">{label}</span>
        </button>
    );
}
