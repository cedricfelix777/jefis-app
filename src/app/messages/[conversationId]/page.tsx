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
    CheckCircle2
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
    DropdownMenuSub,
    DropdownMenuSubContent,
    DropdownMenuSubTrigger,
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

    const isDemo = conversationId?.startsWith('demo_');
    const myId = currentUser?.uid || 'current';

    const convoDocRef = useMemoFirebase(() => {
        if (!firestore || !conversationId || isDemo) return null;
        return doc(firestore, 'chats', conversationId);
    }, [firestore, conversationId, isDemo]);

    const { data: dbConvo } = useDoc<any>(convoDocRef);

    const convo = useMemo(() => {
        if (isDemo) {
            return {
                id: conversationId,
                isGroup: conversationId.includes('group') || conversationId.includes('tech'),
                groupName: 'Sample Group Chat',
                groupType: conversationId.includes('tech') ? 'professional' : 'socializing',
                participants: [myId, 'demo_jane', 'demo_asha', 'demo_brian'],
                participantDetails: {
                    'demo_jane': { displayName: 'Jane Doe (Demo)', profilePictureUrl: 'https://picsum.photos/seed/jane/200' },
                    'demo_asha': { displayName: 'Asha (Demo)', profilePictureUrl: 'https://picsum.photos/seed/asha/200' },
                    'demo_brian': { displayName: 'Brian (Demo)', profilePictureUrl: 'https://picsum.photos/seed/brian/200' },
                    [myId]: { displayName: 'You', profilePictureUrl: currentUser?.photoURL || 'https://picsum.photos/seed/me/200' }
                }
            };
        }
        return dbConvo;
    }, [isDemo, dbConvo, conversationId, myId, currentUser]);

    const otherParticipantId = useMemo(() => convo?.participants?.find((p: any) => p !== myId), [convo, myId]);
    const otherParticipant = useMemo(() => convo?.participantDetails?.[otherParticipantId || ''], [convo, otherParticipantId]);

    const messagesQuery = useMemoFirebase(() => {
        if (!firestore || isDemo) return null;
        return query(collection(firestore, 'chats', conversationId, 'messages'), orderBy('timestamp', 'asc'));
    }, [firestore, conversationId, isDemo]);
    
    const { data: allMessages } = useCollection<Message>(messagesQuery);

    const filteredMessages = useMemo(() => {
        if (!searchQuery.trim()) return allMessages || [];
        return allMessages?.filter(m => m.text?.toLowerCase().includes(searchQuery.toLowerCase())) || [];
    }, [allMessages, searchQuery]);

    useEffect(() => {
        if (scrollAreaRef.current) {
            const viewport = scrollAreaRef.current.querySelector('[data-radix-scroll-area-viewport]');
            if (viewport) viewport.scrollTo({ top: viewport.scrollHeight, behavior: 'auto' });
        }
    }, [filteredMessages]);

    const handleSend = async (payload: Partial<Message>) => {
        if (isDemo) return toast({ title: "Demo Session", description: "Interactions restricted." });
        if (!firestore || !currentUser) return;
        
        const msgRef = collection(firestore, 'chats', conversationId, 'messages');
        await addDocumentNonBlocking(msgRef, {
            ...payload,
            senderId: currentUser.uid,
            timestamp: serverTimestamp(),
        });

        // Trigger FCM Notification to the other participant
        if (otherParticipantId && !convo?.isGroup) {
            fetch('/api/send-notification', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    receiverId: otherParticipantId,
                    title: currentUser.displayName || "New Message",
                    body: payload.text || "Shared a file with you 🌿",
                    data: { conversationId, type: 'chat' }
                })
            }).catch(e => console.warn("Notification trigger failed:", e));
        }

        setMessageText('');
    };

    const isProfessionalGroup = convo?.isGroup && convo?.groupType === 'professional';

    const handleToggleMode = async (mode: 'discussion' | 'meeting') => {
        if (isDemo) return toast({ title: "Mode Switched", description: `${mode === 'meeting' ? 'Meeting' : 'Normal'} Mode Active (Demo)` });
        if (!convoDocRef) return;
        await updateDoc(convoDocRef, { mode });
        toast({ title: "Channel Updated", description: `Switched to ${mode} mode.` });
    };

    const handleLeaveGroup = async () => {
        if (isDemo) return toast({ variant: 'destructive', title: "Demo Restricted", description: "You cannot leave the demo group." });
        if (!convoDocRef || !currentUser) return;
        try {
            await updateDoc(convoDocRef, {
                participants: arrayRemove(currentUser.uid)
            });
            toast({ title: "Left Group", description: "You are no longer a participant." });
            router.push('/messages');
        } catch (e) {
            toast({ variant: 'destructive', title: "Failed to leave" });
        }
    };

    return (
        <div className={cn("container max-w-2xl mx-auto p-0 flex flex-col h-full relative z-0 transition-all duration-700", currentTheme.container)}>
            <header className={cn("flex items-center gap-4 py-4 sticky top-0 z-50 px-4 transition-all duration-500", currentTheme.header)}>
                <Button variant="ghost" size="icon" onClick={() => router.back()} className="rounded-full shrink-0"><ArrowLeft className={currentTheme.textMain}/></Button>
                <div className="flex-1 min-w-0" onClick={() => router.push(`/messages/${conversationId}/info`)} style={{ cursor: 'pointer' }}>
                    <h2 className={cn("font-bold text-lg truncate", currentTheme.textMain)}>
                        {convo?.isGroup ? convo.groupName : otherParticipant?.displayName}
                    </h2>
                    <div className="flex items-center gap-2">
                        <p className={cn("text-[10px] uppercase font-black", isDemo ? "text-amber-500" : "text-green-500")}>
                            {isDemo ? 'Demo Mode' : 'Online'}
                        </p>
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

            <ScrollArea className="flex-1 relative" ref={scrollAreaRef}>
                <div className="space-y-6 p-4">
                    {isDemo && <div className={cn("text-center py-10 opacity-30 italic text-xs", currentTheme.textMain)}>No real history for this sample chat.</div>}
                    {filteredMessages.map(msg => (
                        <div key={msg.id} className={cn("flex flex-col gap-1", msg.senderId === myId ? "items-end" : "items-start")}>
                            {convo?.isGroup && msg.senderId !== myId && (
                                <span className={cn("text-[9px] font-black uppercase ml-2 mb-0.5 opacity-50", currentTheme.textMain)}>
                                    {convo.participantDetails[msg.senderId]?.displayName}
                                </span>
                            )}
                            <div className={cn("rounded-2xl p-4 text-sm max-w-[85%] shadow-sm relative transition-all duration-300", 
                                msg.senderId === myId ? cn(currentTheme.bubbleMe, "rounded-tr-none") : cn(currentTheme.bubbleThem, "rounded-tl-none"))}>
                                <p className="leading-relaxed whitespace-pre-wrap">{msg.text}</p>
                                <span className="text-[8px] font-black uppercase opacity-60 flex justify-end mt-1">
                                    {msg.timestamp?.toDate ? format(msg.timestamp.toDate(), 'h:mm a') : '...'}
                                </span>
                            </div>
                        </div>
                    ))}
                </div>
            </ScrollArea>

            <footer className={cn("p-4 border-t sticky bottom-0 z-50", currentTheme.header)}>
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

                    <Input value={messageText} onChange={e => setMessageText(e.target.value)} placeholder="Send a message..." className={cn("rounded-full border-none h-11 focus-visible:ring-1 transition-all", currentTheme.input, currentTheme.textMain)} />
                    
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
                            {Object.values(convo?.participantDetails || {}).map((p: any, i) => (
                                <div key={i} className="flex items-center justify-between group">
                                    <div className="flex items-center gap-3">
                                        <Avatar className="h-10 w-10 border shadow-sm">
                                            <AvatarImage src={p.profilePictureUrl} />
                                            <AvatarFallback>{p.displayName?.[0]}</AvatarFallback>
                                        </Avatar>
                                        <div className="flex flex-col">
                                            <span className="font-bold text-sm">{p.displayName}</span>
                                            <span className="text-[10px] uppercase font-black opacity-30">{p.id === currentUser?.uid ? 'You' : 'Member'}</span>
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
