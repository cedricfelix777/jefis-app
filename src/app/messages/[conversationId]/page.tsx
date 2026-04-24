
'use client';

import React, { useState, useEffect, useRef, useMemo, type FormEvent } from 'react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useCollection, useDoc, useFirebase, useMemoFirebase } from '@/firebase';
import { addDocumentNonBlocking, setDocumentNonBlocking, updateDocumentNonBlocking } from '@/firebase/non-blocking-updates';
import { cn } from '@/lib/utils';
import { collection, doc, orderBy, query, serverTimestamp, arrayUnion, Timestamp, arrayRemove, where } from 'firebase/firestore';
import { differenceInSeconds, format, isAfter, subMinutes } from 'date-fns';
import { 
    ArrowLeft, 
    Send, 
    Smile, 
    Users, 
    Search, 
    LogOut,
    Zap,
    MessageCircle,
    Briefcase,
    Target,
    CheckCircle2,
    Gamepad2,
    Hash,
    Scissors,
    UserCheck,
    UserMinus,
    ShieldCheck,
    Loader2,
    MoreVertical,
    TrendingUp,
    BarChart3,
    PieChart as PieIcon,
    Flame,
    Plus,
    X,
    MapPin,
    Smartphone,
    FileText,
    ImageIcon,
    Video,
    Info,
    Trash2,
    UserX,
    Flag,
    PlusCircle,
    ChevronDown,
    ChevronUp,
    Calculator,
    Activity,
    ClipboardList,
    Edit3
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
import { Badge } from '@/components/ui/badge';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogFooter,
    DialogDescription,
} from "@/components/ui/dialog";
import {
    Sheet,
    SheetContent,
    SheetHeader,
    SheetTitle,
} from "@/components/ui/sheet";
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import Link from 'next/link';

type Message = {
    id: string;
    text?: string;
    senderId: string;
    timestamp: any;
    mediaUrl?: string;
    mediaType?: string;
    isEdited?: boolean;
    lastEditedAt?: any;
};

type ConversationData = {
    id: string;
    isGroup?: boolean;
    groupName?: string;
    groupAvatar?: string;
    participants: string[];
    participantDetails?: { [key: string]: { displayName: string, profilePictureUrl?: string } };
    groupType?: 'socializing' | 'professional';
    mode?: 'discussion' | 'meeting';
    meetingStartedAt?: any;
    adminId?: string;
    admins?: string[];
};

export default function ConversationPage({ params }: { params: Promise<{ conversationId: string }> }) {
    const { conversationId } = React.use(params);
    const router = useRouter();
    const { toast } = useToast();
    const { firestore, user: currentUser } = useFirebase();
    
    const [messageText, setMessageText] = useState('');
    const [editingMessageId, setEditingMessageId] = useState<string | null>(null);
    const [searchQuery, setSearchQuery] = useState('');
    const [isSearching, setIsSearching] = useState(false);
    const [isMembersDialogOpen, setIsMembersDialogOpen] = useState(false);
    const [isToolboxOpen, setIsToolboxOpen] = useState(false);
    const [isLeaveGroupOpen, setIsLeaveGroupOpen] = useState(false);
    const [isPlusMenuOpen, setIsPlusMenuOpen] = useState(false);
    
    const scrollAreaRef = useRef<HTMLDivElement>(null);
    const isDemo = conversationId?.startsWith('demo_');

    const convoDocRef = useMemoFirebase(() => {
        if (!firestore || !conversationId || isDemo) return null;
        return doc(firestore, 'chats', conversationId);
    }, [firestore, conversationId, isDemo]);

    const { data: realConvo } = useDoc<ConversationData>(convoDocRef);
    const convo = isDemo ? null : realConvo;

    const myId = currentUser?.uid || 'current';
    const isAdmin = useMemo(() => {
        return (convo as any)?.admins?.includes(myId) || (convo as any)?.adminId === myId;
    }, [convo, myId]);

    const messagesQuery = useMemoFirebase(() => {
        if (!firestore || isDemo) return null;
        return query(
            collection(firestore, 'chats', conversationId, 'messages'),
            orderBy('timestamp', 'asc')
        );
    }, [firestore, conversationId, isDemo]);

    const { data: realMessages } = useCollection<Message>(messagesQuery);
    const allMessages = isDemo ? [] : realMessages || [];

    const filteredMessages = useMemo(() => {
        if (!searchQuery.trim()) return allMessages;
        const term = searchQuery.toLowerCase();
        return allMessages.filter(msg => msg.text?.toLowerCase().includes(term));
    }, [allMessages, searchQuery]);

    useEffect(() => {
        if (scrollAreaRef.current) {
            const viewport = scrollAreaRef.current.querySelector('[data-radix-scroll-area-viewport]');
            if (viewport) viewport.scrollTo({ top: viewport.scrollHeight, behavior: 'auto' });
        }
    }, [filteredMessages]);

    const handleSendMessage = (e?: FormEvent) => {
        e?.preventDefault();
        const trimmed = messageText.trim();
        if (!trimmed) return;
        
        if (editingMessageId) {
            handleUpdateMessage();
            return;
        }

        const messagesCollectionRef = firestore && !isDemo ? collection(firestore, 'chats', conversationId, 'messages') : null;
        if (!currentUser || !messagesCollectionRef) return;
        addDocumentNonBlocking(messagesCollectionRef, {
            text: trimmed,
            senderId: currentUser.uid,
            timestamp: serverTimestamp(),
            isEdited: false
        });
        setMessageText('');
    };

    const handleStartEdit = (msg: Message) => {
        const createdAt = msg.timestamp?.toDate ? msg.timestamp.toDate() : new Date();
        const now = new Date();
        if (isAfter(now, new Date(createdAt.getTime() + 15 * 60 * 1000))) {
            toast({ variant: 'destructive', title: "Edit Expired", description: "Messages can only be edited within 15 minutes." });
            return;
        }
        
        setEditingMessageId(msg.id);
        setMessageText(msg.text || '');
    };

    const handleUpdateMessage = async () => {
        const messagesCollectionRef = firestore && !isDemo ? collection(firestore, 'chats', conversationId, 'messages') : null;
        if (!firestore || !editingMessageId || !messagesCollectionRef) return;
        const msgRef = doc(messagesCollectionRef, editingMessageId);
        updateDocumentNonBlocking(msgRef, {
            text: messageText,
            isEdited: true,
            lastEditedAt: serverTimestamp()
        });
        setEditingMessageId(null);
        setMessageText('');
        toast({ title: "Message updated" });
    }

    const handleGameInvite = (game: 'rps' | 'tictactoe') => {
        const roomCode = Math.floor(100000 + Math.random() * 900000).toString();
        const inviteText = `🎮 Let's play ${game === 'rps' ? 'Rock Paper Scissors' : 'X and O'}! Join my room: ${roomCode}`;
        setMessageText(inviteText);
        handleSendMessage();
        router.push(`/gaming/${game}/${roomCode}`);
    };

    const toggleMode = (mode: 'discussion' | 'meeting') => {
        if (!isAdmin || !firestore) return;
        updateDocumentNonBlocking(doc(firestore, 'chats', conversationId), { 
            mode,
            meetingStartedAt: mode === 'meeting' ? serverTimestamp() : null
        });
    };

    const handleShareLocation = () => {
        if (!navigator.geolocation) return toast({ variant: 'destructive', title: "GPS Not Supported" });
        navigator.geolocation.getCurrentPosition(
            (pos) => {
                const text = `📍 My current location: https://www.google.com/maps?q=${pos.coords.latitude},${pos.coords.longitude}`;
                setMessageText(text);
                handleSendMessage();
                setIsPlusMenuOpen(false);
            },
            () => toast({ variant: 'destructive', title: "Permission Denied", description: "Please enable GPS in settings." })
        );
    };

    const headerTitle = convo?.isGroup ? (convo.groupName || 'Group') : (convo?.participantDetails?.[Object.keys(convo?.participantDetails || {}).find(k => k !== myId) || '']?.displayName || 'Chat');
    const isMeeting = convo?.mode === 'meeting';

    return (
        <div className={cn("container max-w-2xl mx-auto p-0 flex flex-col h-full transition-colors duration-500", isMeeting ? "bg-indigo-950/10" : "bg-background")}>
            <header className={cn("flex items-center gap-4 py-4 border-b sticky top-0 z-10 px-4", isMeeting ? "bg-indigo-900 text-white border-indigo-800" : "bg-background border-border")}>
                {isSearching ? (
                    <div className="flex items-center gap-2 w-full">
                        <Button variant="ghost" size="icon" onClick={() => { setIsSearching(false); setSearchQuery(''); }} className={isMeeting ? "text-white" : ""}><ArrowLeft /></Button>
                        <Input placeholder="Search chat..." value={searchQuery} onChange={e => setSearchQuery(e.target.value)} className="rounded-full bg-muted/50 border-none" autoFocus />
                    </div>
                ) : (
                    <>
                        <Button variant="ghost" size="icon" onClick={() => router.back()} className={isMeeting ? "text-white" : ""}><ArrowLeft /></Button>
                        <Link href={`/messages/${conversationId}/info`} className="flex items-center gap-3 flex-1 min-w-0 group hover:opacity-80 transition-opacity cursor-pointer">
                            <Avatar className="h-10 w-10 border-2 border-primary/20 shadow-sm">
                                <AvatarImage src={convo?.isGroup ? convo.groupAvatar : (convo as any)?.participantDetails?.[Object.keys((convo as any)?.participantDetails || {}).find(k => k !== myId) || '']?.profilePictureUrl} />
                                <AvatarFallback>{headerTitle?.charAt(0)}</AvatarFallback>
                            </Avatar>
                            <div className="flex-1 min-w-0">
                                <h2 className="font-bold text-lg truncate tracking-tight">{headerTitle}</h2>
                                <p className={cn("text-[10px] uppercase font-black tracking-widest", isMeeting ? "text-indigo-300" : "text-green-500")}>{convo?.participants ? `${convo.participants.length} members` : 'Online'}</p>
                            </div>
                        </Link>
                        <div className="flex items-center gap-1">
                            <DropdownMenu>
                                <DropdownMenuTrigger asChild><Button variant="ghost" size="icon" className={isMeeting ? "text-white" : ""}><Gamepad2 className="h-5 w-5"/></Button></DropdownMenuTrigger>
                                <DropdownMenuContent align="end" className="w-56">
                                    <DropdownMenuLabel>Invite to Play</DropdownMenuLabel>
                                    <DropdownMenuItem onClick={() => handleGameInvite('rps')} className="gap-2"><Scissors className="h-4 w-4"/> Rock Paper Scissors</DropdownMenuItem>
                                    <DropdownMenuItem onClick={() => handleGameInvite('tictactoe')} className="gap-2"><Hash className="h-4 w-4"/> X and O</DropdownMenuItem>
                                </DropdownMenuContent>
                            </DropdownMenu>
                            <DropdownMenu>
                                <DropdownMenuTrigger asChild><Button variant="ghost" size="icon" className={isMeeting ? "text-white" : ""}><MoreVertical className="h-5 w-5"/></Button></DropdownMenuTrigger>
                                <DropdownMenuContent align="end" className="w-56">
                                    <DropdownMenuItem onClick={() => setIsSearching(true)} className="gap-2"><Search className="h-4 w-4"/> Search</DropdownMenuItem>
                                    <DropdownMenuSeparator />
                                    <DropdownMenuItem onClick={() => setIsMembersDialogOpen(true)} className="gap-2"><Users className="h-4 w-4"/> Members</DropdownMenuItem>
                                    <DropdownMenuItem onClick={() => setIsLeaveGroupOpen(true)} className="text-destructive font-bold gap-2">
                                        <LogOut className="h-4 w-4"/> {convo?.isGroup ? 'Leave Group' : 'Delete Chat'}
                                    </DropdownMenuItem>
                                </DropdownMenuContent>
                            </DropdownMenu>
                        </div>
                    </>
                )}
            </header>

            <ScrollArea className="flex-1" ref={scrollAreaRef}>
                <div className="space-y-4 p-4">
                    {filteredMessages.map(msg => (
                        <div key={msg.id} className={cn("flex flex-col gap-1 group", msg.senderId === myId ? "items-end" : "items-start")}>
                            <div className={cn("rounded-2xl p-3 text-sm max-w-[85%] shadow-sm relative", 
                                msg.senderId === myId 
                                    ? "bg-primary text-primary-foreground rounded-tr-none" 
                                    : "bg-muted rounded-tl-none"
                            )}>
                                <p className="leading-relaxed whitespace-pre-wrap">{msg.text}</p>
                                <div className="flex items-center justify-end gap-1 mt-1 opacity-60">
                                    {msg.isEdited && <span className="text-[8px] italic uppercase font-bold">(edited)</span>}
                                    <span className="text-[9px] font-mono">
                                        {msg.timestamp?.toDate ? format(msg.timestamp.toDate(), 'h:mm a') : 'Now'}
                                    </span>
                                </div>
                                {msg.senderId === myId && (
                                    <Button 
                                        variant="ghost" 
                                        size="icon" 
                                        className="h-6 w-6 absolute -left-8 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity"
                                        onClick={() => handleStartEdit(msg)}
                                    >
                                        <Edit3 className="h-3 w-3" />
                                    </Button>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            </ScrollArea>

            <footer className="p-4 border-t bg-background">
                {editingMessageId && (
                    <div className="bg-muted px-4 py-2 text-xs flex items-center justify-between rounded-t-xl animate-in slide-in-from-bottom-2">
                        <span className="font-bold flex items-center gap-2"><Edit3 className="h-3 w-3"/> Editing message</span>
                        <Button variant="ghost" size="sm" className="h-4 text-[10px]" onClick={() => { setEditingMessageId(null); setMessageText(''); }}>Cancel</Button>
                    </div>
                )}
                <form onSubmit={handleSendMessage} className="flex items-center gap-2">
                    <DropdownMenu open={isPlusMenuOpen} onOpenChange={setIsPlusMenuOpen}>
                        <DropdownMenuTrigger asChild>
                            <Button type="button" variant="ghost" size="icon" className={cn("rounded-full transition-transform", isPlusMenuOpen && "rotate-45")}><Plus className="h-6 w-6"/></Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent side="top" align="start" className="w-64 p-2 grid grid-cols-2 gap-2">
                            <AttachmentOption icon={<MapPin/>} label="Location" color="bg-green-500" onClick={handleShareLocation}/>
                            <AttachmentOption icon={<ImageIcon/>} label="Photos" color="bg-purple-500" onClick={() => {}}/>
                        </DropdownMenuContent>
                    </DropdownMenu>
                    
                    <Input 
                        value={messageText} 
                        onChange={e => setMessageText(e.target.value)} 
                        placeholder={editingMessageId ? "Edit your message..." : "Type a message..."} 
                        className="rounded-full border-none h-11 bg-muted/50" 
                    />
                    
                    <Button type="submit" size="icon" className="rounded-full h-11 w-11 shrink-0 shadow-lg"><Send className="h-5 w-5"/></Button>
                </form>
            </footer>

            <ProfessionalToolbox isOpen={isToolboxOpen} onOpenChange={setIsToolboxOpen} convo={convo} isAdmin={isAdmin}/>
            <Dialog open={isMembersDialogOpen} onOpenChange={setIsMembersDialogOpen}>
                <DialogContent><DialogHeader><DialogTitle>Members</DialogTitle></DialogHeader></DialogContent>
            </Dialog>
        </div>
    )
}

function AttachmentOption({ icon, label, color, onClick }: { icon: React.ReactNode, label: string, color: string, onClick: () => void }) {
    return (
        <button onClick={onClick} className="flex flex-col items-center gap-1.5 p-2 rounded-xl hover:bg-muted transition-colors">
            <div className={cn("h-10 w-10 rounded-full flex items-center justify-center text-white shadow-sm", color)}>{icon}</div>
            <span className="text-[10px] font-bold uppercase text-muted-foreground">{label}</span>
        </button>
    )
}

function ProfessionalToolbox({ isOpen, onOpenChange, convo, isAdmin }: any) { return null; }
