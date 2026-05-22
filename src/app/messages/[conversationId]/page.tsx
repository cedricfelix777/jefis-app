'use client';

import React, { useState, useEffect, useRef, useMemo } from 'react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useCollection, useDoc, useFirebase, useMemoFirebase } from '@/firebase';
import { addDocumentNonBlocking } from '@/firebase/non-blocking-updates';
import { cn } from '@/lib/utils';
import { collection, doc, orderBy, query, serverTimestamp, updateDoc, arrayRemove } from 'firebase/firestore';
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
    Loader2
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
} from "@/components/ui/dialog";
import { Label } from '@/components/ui/label';
import { ReportDialog } from '@/components/report-dialog';
import { useChatStore } from '@/lib/store';
import { CHAT_THEMES } from '@/lib/theme-config';
import { ProfessionalToolbox } from '@/components/professional-toolbox/toolbox-sheet';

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
    
    const [isReportOpen, setIsReportOpen] = useState(false);
    const [isMembersOpen, setIsMembersOpen] = useState(false);
    const [isClearConfirmOpen, setIsClearConfirmOpen] = useState(false);

    const scrollAreaRef = useRef<HTMLDivElement>(null);

    const myId = currentUser?.uid || 'current';

    const convoDocRef = useMemoFirebase(() => {
        if (!firestore || !conversationId) return null;
        return doc(firestore, 'chats', conversationId);
    }, [firestore, conversationId]);

    const { data: convo, isLoading: isConvoLoading } = useDoc<any>(convoDocRef);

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
                // Use a small timeout to ensure DOM layout is complete
                setTimeout(() => {
                    viewport.scrollTo({ top: viewport.scrollHeight, behavior: 'smooth' });
                }, 100);
            }
        }
    }, [filteredMessages.length]);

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

            // Update parent conversation last message
            await updateDoc(doc(firestore, 'chats', conversationId), {
                lastMessage: text,
                lastMessageSender: currentUser.uid,
                lastMessageTimestamp: serverTimestamp()
            });

            // Trigger FCM Notification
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
        } catch (e) {
            toast({ variant: 'destructive', title: "Signal Cut", description: "Failed to broadcast message." });
        }
    };

    const isProfessionalGroup = convo?.isGroup && convo?.groupType === 'professional';

    const handleToggleMode = async (mode: 'discussion' | 'meeting') => {
        if (!convoDocRef) return;
        await updateDoc(convoDocRef, { mode });
        toast({ title: "Channel Mode Synchronized", description: `Active: ${mode}` });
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
                        {convo?.mode === 'meeting' && (
                            <span className="bg-indigo-600 px-1.5 py-0.5 rounded-full text-[8px] font-black uppercase text-white animate-pulse">Meeting</span>
                        )}
                    </div>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                    {isProfessionalGroup && (
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="icon" className={cn("rounded-full h-9 w-9", convo?.mode === 'meeting' ? "text-indigo-600 bg-indigo-50" : "text-primary bg-primary/5")}>
                                    <Briefcase className="h-5 w-5" />
                                </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end" className="w-64 rounded-[1.5rem] p-2">
                                <DropdownMenuLabel className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Context Execution</DropdownMenuLabel>
                                <DropdownMenuItem onClick={() => handleToggleMode('discussion')} className="rounded-xl gap-3">
                                    <div className="h-8 w-8 rounded-lg bg-green-50 flex items-center justify-center text-green-600"><Mic className="h-4 w-4"/></div>
                                    <div className="flex flex-col">
                                        <span className="font-bold text-sm">Normal Mode</span>
                                        <span className="text-[10px] opacity-60">Standard group talk</span>
                                    </div>
                                </DropdownMenuItem>
                                <DropdownMenuItem onClick={() => handleToggleMode('meeting')} className="rounded-xl gap-3">
                                    <div className="h-8 w-8 rounded-lg bg-indigo-50 flex items-center justify-center text-indigo-600"><Zap className="h-4 w-4"/></div>
                                    <div className="flex flex-col">
                                        <span className="font-bold text-sm">Meeting Mode</span>
                                        <span className="text-[10px] opacity-60">High-focus team sync</span>
                                    </div>
                                </DropdownMenuItem>
                                <DropdownMenuSeparator />
                                <DropdownMenuLabel className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Professional Toolbox</DropdownMenuLabel>
                                <DropdownMenuItem onClick={() => setIsToolboxOpen(true)} className="rounded-xl gap-3">
                                    <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
                                        <Grid3X3 className="h-4 w-4" />
                                    </div>
                                    <div className="flex flex-col">
                                        <span className="font-bold text-sm">Open Workspace</span>
                                        <span className="text-[10px] opacity-60">Strategies, Agendas, Budgets</span>
                                    </div>
                                </DropdownMenuItem>
                            </DropdownMenuContent>
                        </DropdownMenu>
                    )}

                    <Button variant="ghost" size="icon" onClick={() => setIsSearching(!isSearching)}><Search className={cn("h-5 w-5", currentTheme.textMain)}/></Button>
                    
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon"><EllipsisVertical className={cn("h-5 w-5", currentTheme.textMain)}/></Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-60 rounded-[1.5rem] p-2">
                            <DropdownMenuLabel className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Context Options</DropdownMenuLabel>
                            
                            <DropdownMenuItem onClick={() => router.push(`/messages/${conversationId}/info`)} className="rounded-xl gap-2">
                                <Settings2 className="h-4 w-4" /> Info & Shared Files
                            </DropdownMenuItem>

                            {convo?.isGroup && (
                                <DropdownMenuItem onClick={() => setIsMembersOpen(true)} className="rounded-xl gap-2">
                                    <Users className="h-4 w-4" /> View Group Members
                                </DropdownMenuItem>
                            )}

                            <DropdownMenuItem onClick={() => router.push('/settings')} className="rounded-xl gap-2">
                                <Palette className="h-4 w-4 text-primary" /> Change Theme
                            </DropdownMenuItem>
                            
                            <DropdownMenuSeparator />
                            
                            {convo?.isGroup ? (
                                <>
                                    <DropdownMenuItem onClick={() => setIsReportOpen(true)} className="rounded-xl gap-2">
                                        <ShieldAlert className="h-4 w-4 text-orange-600" /> Report Misconduct
                                    </DropdownMenuItem>
                                    <DropdownMenuItem onClick={handleLeaveGroup} className="rounded-xl gap-2 text-destructive">
                                        <LogOut className="h-4 w-4" /> Leave / Exit Group
                                    </DropdownMenuItem>
                                </>
                            ) : (
                                <DropdownMenuItem onClick={() => setIsReportOpen(true)} className="rounded-xl gap-2">
                                    <Flag className="h-4 w-4 text-orange-600" /> Report User
                                </DropdownMenuItem>
                            )}
                            
                            <DropdownMenuItem onClick={() => setIsClearConfirmOpen(true)} className="rounded-xl gap-2 text-destructive">
                                <Trash2 className="h-4 w-4" /> Clear Local History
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
                                {convo?.isGroup && msg.senderId !== myId && (
                                    <span className={cn("text-[9px] font-black uppercase ml-2 mb-0.5 opacity-50", currentTheme.textMain)}>
                                        {convo.participantDetails[msg.senderId]?.displayName}
                                    </span>
                                )}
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

            {/* Footer / Input */}
            <footer className={cn("p-4 border-t pb-8 bg-background/95 backdrop-blur-md z-50", currentTheme.header)}>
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
                            <AttachmentBtn icon={<User/>} label="Contact" color="bg-orange-500" />
                            <AttachmentBtn icon={<BarChart3/>} label="Poll" color="bg-indigo-500" />
                            <AttachmentBtn icon={<Grid3X3/>} label="Table" color="bg-slate-700" />
                        </DropdownMenuContent>
                    </DropdownMenu>
                    
                    <Button type="button" variant="ghost" size="icon" className="rounded-full h-11 w-11 shrink-0 bg-muted/50 text-muted-foreground hover:text-primary">
                        <Camera className={cn("h-5 w-5", currentTheme.textMain)} />
                    </Button>

                    <Input 
                        value={messageText} 
                        onChange={e => setMessageText(e.target.value)} 
                        placeholder="Say something..." 
                        autoComplete="off"
                        className={cn("rounded-full border-none h-11 focus-visible:ring-1 transition-all bg-muted/50", currentTheme.textMain)} 
                    />
                    
                    {!messageText.trim() ? (
                        <Button type="button" variant="ghost" size="icon" className="rounded-full h-11 w-11 shrink-0 bg-primary/10 text-primary">
                            <Mic className={cn("h-5 w-5", currentTheme.textMain)} />
                        </Button>
                    ) : (
                        <Button type="submit" size="icon" className={cn("rounded-full h-11 w-11 shrink-0 shadow-lg", currentTheme.button)}>
                            <Send className="h-4 w-4 text-white"/>
                        </Button>
                    )}
                </form>
            </footer>

            {isProfessionalGroup && (
                <ProfessionalToolbox 
                    isOpen={isToolboxOpen} 
                    onOpenChange={setIsToolboxOpen} 
                    convoId={conversationId} 
                />
            )}

            <Dialog open={isMembersOpen} onOpenChange={setIsMembersOpen}>
                <DialogContent className="rounded-[2.5rem] max-w-sm">
                    <DialogHeader>
                        <DialogTitle className="text-2xl font-black italic uppercase tracking-tighter">Group Members</DialogTitle>
                    </DialogHeader>
                    <ScrollArea className="max-h-[300px] pr-4">
                        <div className="py-4 space-y-4">
                            {convo && Object.values(convo.participantDetails || {}).map((p: any, i) => (
                                <div key={i} className="flex items-center justify-between group">
                                    <div className="flex items-center gap-3">
                                        <Avatar className="h-10 w-10 border shadow-sm">
                                            <AvatarImage src={p.profilePictureUrl} />
                                            <AvatarFallback>{p.displayName?.[0]}</AvatarFallback>
                                        </Avatar>
                                        <div className="flex flex-col">
                                            <span className="font-bold text-sm">{p.displayName}</span>
                                            <span className="text-[10px] uppercase font-black opacity-30">Participant</span>
                                        </div>
                                    </div>
                                    <Button variant="ghost" size="icon" className="h-8 w-8 rounded-full opacity-0 group-hover:opacity-100 transition-opacity" onClick={() => router.push(`/profile/${p.id}`)}><User className="h-4 w-4"/></Button>
                                </div>
                            ))}
                        </div>
                    </ScrollArea>
                </DialogContent>
            </Dialog>

            <ReportDialog isOpen={isReportOpen} onOpenChange={setIsReportOpen} reportedUserId={convo?.isGroup ? conversationId : (otherParticipantId || '')} reportedContentType={convo?.isGroup ? 'post' : 'profile'} />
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
