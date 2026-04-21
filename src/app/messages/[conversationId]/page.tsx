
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
import { differenceInSeconds, format } from 'date-fns';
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
    Flag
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

const DEMO_CONVOS: Record<string, ConversationData> = {
    'demo_private': {
        id: 'demo_private',
        participants: ['current', 'demo_jane'],
        participantDetails: {
            'demo_jane': { displayName: 'Jane Doe (Demo)', profilePictureUrl: 'https://picsum.photos/seed/jane/200' },
            'current': { displayName: 'You' }
        },
        isGroup: false
    },
    'demo_tech_group': {
        id: 'demo_tech_group',
        isGroup: true,
        groupName: 'Wholesale Partners Arusha (Demo)',
        groupType: 'professional',
        participants: ['current', 'demo_asha', 'demo_brian'],
        participantDetails: {
            'current': { displayName: 'You' },
            'demo_asha': { displayName: 'Asha' },
            'demo_brian': { displayName: 'Brian' }
        },
        adminId: 'current',
        admins: ['current'],
        mode: 'meeting',
        meetingStartedAt: new Date(Date.now() - 1200000)
    }
};

const DEMO_MESSAGES: Record<string, Message[]> = {
    'demo_private': [
        { id: 'm1', text: 'Hello! I saw your listing for the Pixel 8 Pro.', senderId: 'current', timestamp: { toDate: () => new Date(Date.now() - 3600000) } },
        { id: 'm2', text: 'Hi! Yes, it is still available. Here is the latest stock list.', senderId: 'demo_jane', timestamp: { toDate: () => new Date(Date.now() - 3000000) } },
        { id: 'm4', text: 'Check out the new stock list! 📷', senderId: 'demo_jane', timestamp: { toDate: () => new Date() } }
    ],
    'demo_tech_group': [
        { id: 'gm1', text: 'Has everyone reviewed the Q3 goals?', senderId: 'demo_asha', timestamp: { toDate: () => new Date(Date.now() - 5000000) } },
        { id: 'gm2', text: 'Yes, looking good.', senderId: 'demo_brian', timestamp: { toDate: () => new Date(Date.now() - 4000000) } },
        { id: 'gm3', text: 'Starting meeting now.', senderId: 'current', timestamp: { toDate: () => new Date(Date.now() - 1200000) } }
    ]
};

export default function ConversationPage({ params }: { params: Promise<{ conversationId: string }> }) {
    const { conversationId } = React.use(params);
    const router = useRouter();
    const { toast } = useToast();
    const { firestore, user: currentUser } = useFirebase();
    
    const [messageText, setMessageText] = useState('');
    const [searchQuery, setSearchQuery] = useState('');
    const [isSearching, setIsSearching] = useState(false);
    const [isMembersDialogOpen, setIsMembersDialogOpen] = useState(false);
    const [isToolboxOpen, setIsToolboxOpen] = useState(false);
    const [isLeaveGroupOpen, setIsLeaveGroupOpen] = useState(false);
    const [isPlusMenuOpen, setIsPlusMenuOpen] = useState(false);
    const [meetingDuration, setMeetingDuration] = useState('00:00:00');
    
    const scrollAreaRef = useRef<HTMLDivElement>(null);
    const isDemo = conversationId?.startsWith('demo_');

    const convoDocRef = useMemoFirebase(() => {
        if (!firestore || !conversationId || isDemo) return null;
        return doc(firestore, 'chats', conversationId);
    }, [firestore, conversationId, isDemo]);

    const { data: realConvo } = useDoc<ConversationData>(convoDocRef);
    const convo = isDemo ? DEMO_CONVOS[conversationId] : realConvo;

    const myId = currentUser?.uid || 'current';
    const isAdmin = useMemo(() => {
        return convo?.admins?.includes(myId) || convo?.adminId === myId;
    }, [convo, myId]);

    const messagesCollectionRef = useMemoFirebase(() => {
        if (!firestore || isDemo) return null;
        return collection(firestore, 'chats', conversationId, 'messages');
    }, [firestore, conversationId, isDemo]);

    const { data: realMessages } = useCollection<Message>(messagesCollectionRef ? query(messagesCollectionRef, orderBy('timestamp', 'asc')) : null);
    const allMessages = isDemo ? DEMO_MESSAGES[conversationId] || [] : realMessages || [];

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

    useEffect(() => {
        if (convo?.mode === 'meeting' && convo.meetingStartedAt) {
            const interval = setInterval(() => {
                const start = convo.meetingStartedAt instanceof Timestamp ? convo.meetingStartedAt.toDate() : new Date(convo.meetingStartedAt);
                const diff = differenceInSeconds(new Date(), start);
                const h = Math.floor(diff / 3600).toString().padStart(2, '0');
                const m = Math.floor((diff % 3600) / 60).toString().padStart(2, '0');
                const s = (diff % 60).toString().padStart(2, '0');
                setMeetingDuration(`${h}:${m}:${s}`);
            }, 1000);
            return () => clearInterval(interval);
        }
    }, [convo?.mode, convo?.meetingStartedAt]);

    const handleSendMessage = (e?: FormEvent) => {
        e?.preventDefault();
        const trimmed = messageText.trim();
        if (!trimmed) return;
        if (isDemo) {
            toast({ title: "Demo Mode", description: "Message sent visually." });
            setMessageText('');
            return;
        }
        if (!currentUser || !messagesCollectionRef) return;
        addDocumentNonBlocking(messagesCollectionRef, {
            text: trimmed,
            senderId: currentUser.uid,
            timestamp: serverTimestamp(),
        });
        setMessageText('');
    };

    const handleGameInvite = (game: 'rps' | 'tictactoe') => {
        const roomCode = Math.floor(100000 + Math.random() * 900000).toString();
        const inviteText = `🎮 Let's play ${game === 'rps' ? 'Rock Paper Scissors' : 'X and O'}! Join my room: ${roomCode}`;
        setMessageText(inviteText);
        handleSendMessage();
        router.push(`/gaming/${game}/${roomCode}`);
    };

    const toggleMode = (mode: 'discussion' | 'meeting') => {
        if (isDemo) return toast({ title: "Demo Mode" });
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
            {isMeeting && (
                <div className="bg-indigo-600 text-white px-4 py-1.5 flex items-center justify-between shadow-lg animate-in slide-in-from-top duration-300">
                    <div className="flex items-center gap-2"><div className="h-2 w-2 bg-red-500 rounded-full animate-pulse"/><span className="text-[10px] font-bold uppercase tracking-widest">Meeting Live</span></div>
                    <div className="font-mono text-xs">{meetingDuration}</div>
                </div>
            )}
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
                                <AvatarImage src={convo?.isGroup ? convo.groupAvatar : convo?.participantDetails?.[Object.keys(convo?.participantDetails || {}).find(k => k !== myId) || '']?.profilePictureUrl} />
                                <AvatarFallback>{headerTitle?.charAt(0)}</AvatarFallback>
                            </Avatar>
                            <div className="flex-1 min-w-0">
                                <h2 className="font-bold text-lg truncate tracking-tight">{headerTitle}</h2>
                                <p className={cn("text-[10px] uppercase font-black tracking-widest", isMeeting ? "text-indigo-300" : "text-green-500")}>{convo?.isGroup ? `${convo.participants.length} members` : 'Online'}</p>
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
                            {convo?.groupType === 'professional' && (
                                <Button variant="ghost" size="icon" onClick={() => setIsToolboxOpen(true)} className={isMeeting ? "text-white" : ""}><Briefcase className="h-5 w-5"/></Button>
                            )}
                            <DropdownMenu>
                                <DropdownMenuTrigger asChild><Button variant="ghost" size="icon" className={isMeeting ? "text-white" : ""}><MoreVertical className="h-5 w-5"/></Button></DropdownMenuTrigger>
                                <DropdownMenuContent align="end" className="w-56">
                                    <DropdownMenuItem onClick={() => setIsSearching(true)} className="gap-2"><Search className="h-4 w-4"/> Search</DropdownMenuItem>
                                    <DropdownMenuItem asChild><Link href={`/messages/${conversationId}/info`} className="flex items-center gap-2 cursor-pointer"><Info className="h-4 w-4"/> View Info</Link></DropdownMenuItem>
                                    
                                    <DropdownMenuSeparator />
                                    
                                    <DropdownMenuItem onClick={() => toast({ title: "Chat Cleared", description: "History cleared locally." })} className="gap-2">
                                        <Trash2 className="h-4 w-4"/> Clear Chat
                                    </DropdownMenuItem>

                                    {isAdmin && convo?.isGroup && (
                                        <>
                                            <DropdownMenuItem onClick={() => toggleMode('meeting')} className="gap-2"><Zap className="h-4 w-4 text-indigo-600"/> Meeting Mode</DropdownMenuItem>
                                            <DropdownMenuItem onClick={() => toggleMode('discussion')} className="gap-2"><MessageCircle className="h-4 w-4 text-green-600"/> Discussion Mode</DropdownMenuItem>
                                        </>
                                    )}
                                    
                                    <DropdownMenuItem onClick={() => setIsMembersDialogOpen(true)} className="gap-2"><Users className="h-4 w-4"/> Members</DropdownMenuItem>
                                    
                                    {!convo?.isGroup && (
                                        <DropdownMenuItem onClick={() => toast({ title: "User Blocked" })} className="gap-2 text-destructive">
                                            <UserX className="h-4 w-4"/> Block User
                                        </DropdownMenuItem>
                                    )}

                                    <DropdownMenuItem onClick={() => toast({ title: "Report Sent" })} className="gap-2">
                                        <Flag className="h-4 w-4"/> Report
                                    </DropdownMenuItem>

                                    <DropdownMenuSeparator />
                                    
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
                        <div key={msg.id} className={cn("flex flex-col gap-1", msg.senderId === myId ? "items-end" : "items-start")}>
                            {convo?.isGroup && msg.senderId !== myId && (
                                <span className="text-[10px] font-bold text-muted-foreground ml-2">{convo.participantDetails?.[msg.senderId]?.displayName}</span>
                            )}
                            <div className={cn("rounded-2xl p-3 text-sm max-w-[85%] shadow-sm transition-all hover:shadow-md", 
                                msg.senderId === myId 
                                    ? (isMeeting ? "bg-white text-indigo-900 rounded-tr-none border border-indigo-100" : "bg-primary text-primary-foreground rounded-tr-none") 
                                    : (isMeeting ? "bg-indigo-800 text-white rounded-tl-none" : "bg-muted rounded-tl-none")
                            )}>
                                <p className="leading-relaxed whitespace-pre-wrap">{msg.text}</p>
                                <span className="text-[9px] opacity-60 block text-right mt-1 font-mono">
                                    {msg.timestamp?.toDate ? format(msg.timestamp.toDate(), 'h:mm a') : 'Now'}
                                </span>
                            </div>
                        </div>
                    ))}
                </div>
            </ScrollArea>

            <footer className={cn("p-4 border-t", isMeeting ? "bg-indigo-900 border-indigo-800" : "bg-background")}>
                <form onSubmit={handleSendMessage} className="flex items-center gap-2">
                    <DropdownMenu open={isPlusMenuOpen} onOpenChange={setIsPlusMenuOpen}>
                        <DropdownMenuTrigger asChild>
                            <Button type="button" variant="ghost" size="icon" className={cn("rounded-full transition-transform", isPlusMenuOpen && "rotate-45", isMeeting ? "text-white" : "")}><Plus className="h-6 w-6"/></Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent side="top" align="start" className="w-64 p-2 grid grid-cols-2 gap-2">
                            <AttachmentOption icon={<Users/>} label="Contacts" color="bg-blue-500" onClick={() => toast({ title: "Opening System Contacts..." })}/>
                            <AttachmentOption icon={<MapPin/>} label="Location" color="bg-green-500" onClick={handleShareLocation}/>
                            <AttachmentOption icon={<ImageIcon/>} label="Photos" color="bg-purple-500" onClick={() => toast({ title: "Opening Gallery..." })}/>
                            <AttachmentOption icon={<Video/>} label="Videos" color="bg-pink-500" onClick={() => toast({ title: "Opening Video Gallery..." })}/>
                            <AttachmentOption icon={<FileText/>} label="Documents" color="bg-orange-500" onClick={() => toast({ title: "Opening Documents..." })}/>
                            <AttachmentOption icon={<Smartphone/>} label="My Listings" color="bg-primary" onClick={() => toast({ title: "Select a published item to share..." })}/>
                        </DropdownMenuContent>
                    </DropdownMenu>
                    
                    <Input 
                        value={messageText} 
                        onChange={e => setMessageText(e.target.value)} 
                        placeholder="Type a message..." 
                        className={cn("rounded-full border-none h-11 focus-visible:ring-1 transition-all", isMeeting ? "bg-indigo-800 text-white placeholder:text-indigo-300" : "bg-muted/50")} 
                    />
                    
                    <Button type="button" variant="ghost" size="icon" className={isMeeting ? "text-white" : ""} onClick={() => (document.activeElement as HTMLElement)?.focus()}>
                        <Smile className="h-5 w-5"/>
                    </Button>

                    <Button type="submit" size="icon" className="rounded-full h-11 w-11 shrink-0 shadow-lg active:scale-95"><Send className="h-5 w-5"/></Button>
                </form>
            </footer>

            <ProfessionalToolbox isOpen={isToolboxOpen} onOpenChange={setIsToolboxOpen} convo={convo} isAdmin={isAdmin}/>
            
            <Dialog open={isMembersDialogOpen} onOpenChange={setIsMembersDialogOpen}>
                <DialogContent>
                    <DialogHeader><DialogTitle>Group Members</DialogTitle></DialogHeader>
                    <div className="space-y-4 max-h-[60vh] overflow-y-auto pr-2">
                        {convo?.participants.map(p => (
                            <div key={p} className="flex items-center justify-between p-2 rounded-lg hover:bg-muted/30 transition-colors">
                                <div className="flex items-center gap-3">
                                    <Avatar className="h-8 w-8 border"><AvatarImage src={convo.participantDetails?.[p]?.profilePictureUrl}/><AvatarFallback>{convo.participantDetails?.[p]?.displayName?.charAt(0)}</AvatarFallback></Avatar>
                                    <div>
                                        <p className="text-sm font-bold">{convo.participantDetails?.[p]?.displayName || p} {p === myId && "(You)"}</p>
                                        {(convo.admins?.includes(p) || convo.adminId === p) && <Badge variant="secondary" className="text-[8px] h-4 uppercase font-black">Admin</Badge>}
                                    </div>
                                </div>
                                {isAdmin && p !== myId && (
                                    <DropdownMenu>
                                        <DropdownMenuTrigger asChild><Button variant="ghost" size="icon"><MoreVertical className="h-4 w-4"/></Button></DropdownMenuTrigger>
                                        <DropdownMenuContent>
                                            <DropdownMenuItem onClick={() => { if(!isDemo && firestore) updateDocumentNonBlocking(doc(firestore, 'chats', conversationId), { admins: arrayUnion(p) }); toast({ title: "Admin Promoted" }); }} className="gap-2"><UserCheck className="h-4 w-4"/> Make Admin</DropdownMenuItem>
                                            <DropdownMenuItem onClick={() => { if(!isDemo && firestore) updateDocumentNonBlocking(doc(firestore, 'chats', conversationId), { participants: arrayRemove(p), admins: arrayRemove(p) }); toast({ title: "Member Removed" }); }} className="text-destructive gap-2"><UserMinus className="h-4 w-4"/> Kick Member</DropdownMenuItem>
                                        </DropdownMenuContent>
                                    </DropdownMenu>
                                )}
                            </div>
                        ))}
                    </div>
                </DialogContent>
            </Dialog>

            <Dialog open={isLeaveGroupOpen} onOpenChange={setIsLeaveGroupOpen}>
                <DialogContent>
                    <DialogHeader><DialogTitle>Leave Group?</DialogTitle><DialogDescription>You will no longer receive messages from this group. This action is permanent.</DialogDescription></DialogHeader>
                    <DialogFooter className="gap-2">
                        <Button variant="outline" onClick={() => setIsLeaveGroupOpen(false)}>Cancel</Button>
                        <Button variant="destructive" onClick={() => { if(!isDemo && currentUser && firestore) updateDocumentNonBlocking(doc(firestore, 'chats', conversationId), { participants: arrayRemove(currentUser.uid) }); router.push('/messages'); }}>Confirm Leave</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    )
}

function AttachmentOption({ icon, label, color, onClick }: { icon: React.ReactNode, label: string, color: string, onClick: () => void }) {
    return (
        <button onClick={onClick} className="flex flex-col items-center gap-1.5 p-2 rounded-xl hover:bg-muted transition-colors">
            <div className={cn("h-10 w-10 rounded-full flex items-center justify-center text-white shadow-sm", color)}>
                {icon}
            </div>
            <span className="text-[10px] font-bold uppercase text-muted-foreground">{label}</span>
        </button>
    )
}

function ProfessionalToolbox({ isOpen, onOpenChange, convo, isAdmin }: { isOpen: boolean, onOpenChange: any, convo?: any, isAdmin: boolean }) {
    const [certifying, setCertifying] = useState(false);
    const [votes, setVotes] = useState(0);
    const { toast } = useToast();

    if (!convo || convo.groupType !== 'professional') return null;

    const handleCertify = () => {
        setCertifying(true);
        setTimeout(() => {
            setVotes(prev => prev + 1);
            setCertifying(false);
            if (votes + 1 >= 2) {
                toast({ title: "Report Certified ✅", description: "Data has been published to all members." });
            } else {
                toast({ title: "Vote Registered", description: "Waiting for admin majority (50%+)..." });
            }
        }, 1500);
    };

    return (
        <Sheet open={isOpen} onOpenChange={onOpenChange}>
            <SheetContent side="right" className="w-full sm:max-w-3xl p-0 flex flex-col border-l-4 border-indigo-600">
                <SheetHeader className="p-6 border-b bg-indigo-50/50">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3"><ShieldCheck className="text-indigo-600 h-6 w-6"/><SheetTitle className="text-2xl font-black italic tracking-tighter">PROFESSIONAL TOOLBOX</SheetTitle></div>
                        {isAdmin && (
                            <Button size="sm" variant="outline" onClick={handleCertify} disabled={certifying || votes >= 2} className="border-indigo-600 text-indigo-600 hover:bg-indigo-50">
                                {certifying ? <Loader2 className="animate-spin h-3 w-3 mr-2"/> : <CheckCircle2 className="h-3 w-3 mr-2"/>}
                                {votes >= 2 ? "Certified" : `Certify (${votes}/2)`}
                            </Button>
                        )}
                    </div>
                    <p className="text-xs text-indigo-600 font-bold uppercase tracking-widest mt-1">Administrative Workspace</p>
                </SheetHeader>
                <Tabs defaultValue="overview" className="flex-1">
                    <TabsList className="w-full justify-start px-6 border-b h-14 bg-indigo-900 rounded-none"><TabsTrigger value="overview" className="data-[state=active]:bg-indigo-700 text-white">Overview</TabsTrigger><TabsTrigger value="performance" className="data-[state=active]:bg-indigo-700 text-white">Performance</TabsTrigger><TabsTrigger value="planning" className="data-[state=active]:bg-indigo-700 text-white">Planning</TabsTrigger><TabsTrigger value="finance" className="data-[state=active]:bg-indigo-700 text-white">Finance</TabsTrigger></TabsList>
                    <ScrollArea className="flex-1 p-6 bg-slate-50">
                        <TabsContent value="overview" className="space-y-6">
                            <Card className="border-l-4 border-l-indigo-600"><CardHeader><CardTitle className="text-sm flex items-center gap-2 uppercase tracking-widest"><Target className="h-4 w-4"/> Company Aims</CardTitle></CardHeader><CardContent><ul className="text-sm space-y-2 list-disc pl-4 text-muted-foreground"><li>Expand market reach by 25% in the Lake Zone.</li><li>Achieve top-rated seller status for all subsidiary shops.</li><li>Automate inventory tracking by Q4.</li></ul></CardContent></Card>
                            <Card><CardHeader><CardTitle className="text-sm uppercase tracking-widest">Market Position</CardTitle></CardHeader><CardContent><div className="flex items-center justify-between border-b pb-2"><span className="text-xs font-bold">Region</span><span className="text-xs font-bold">Position</span></div><div className="flex items-center justify-between py-2 text-sm"><span>Lake Zone</span><Badge className="bg-green-500">Tier 1</Badge></div><div className="flex items-center justify-between py-2 text-sm"><span>Coastal</span><Badge className="bg-amber-500">Tier 3</Badge></div></CardContent></Card>
                        </TabsContent>

                        <TabsContent value="performance" className="space-y-6">
                            <div className="grid grid-cols-2 gap-4"><Card className="p-4 flex flex-col gap-2"><div className="flex items-center gap-2 text-indigo-600 font-bold"><TrendingUp className="h-4 w-4"/> Reach</div><p className="text-2xl font-black">74.2%</p><Progress value={74} className="h-1"/></Card><Card className="p-4 flex flex-col gap-2"><div className="flex items-center gap-2 text-orange-600 font-bold"><Flame className="h-4 w-4"/> Turnover</div><p className="text-2xl font-black">1.2x</p><Progress value={30} className="h-1"/></Card></div>
                            <Card><CardHeader><CardTitle className="text-sm uppercase">Category Performance</CardTitle></CardHeader><CardContent>
                                <Table><TableHeader><TableRow><TableHead className="text-[10px]">Category</TableHead><TableHead className="text-[10px] text-right">Growth</TableHead></TableRow></TableHeader><TableBody><TableRow><TableCell className="text-xs font-medium">Smartphones</TableCell><TableCell className="text-xs text-right font-bold text-green-500">+12%</TableCell></TableRow><TableRow><TableCell className="text-xs font-medium">Laptops</TableCell><TableCell className="text-xs text-right font-bold text-red-500">-3%</TableCell></TableRow></TableBody></Table>
                            </CardContent></Card>
                        </TabsContent>

                        <TabsContent value="planning" className="space-y-6">
                             <Table className="border bg-white rounded-xl overflow-hidden shadow-sm"><TableHeader><TableRow className="bg-indigo-50"><TableHead className="text-[10px] font-bold uppercase">Plan Branch</TableHead><TableHead className="text-[10px] font-bold text-right uppercase">Status</TableHead></TableRow></TableHeader><TableBody><TableRow><TableCell className="text-xs font-semibold">Logistics Optimization</TableCell><TableCell className="text-right"><Badge className="bg-green-500 text-[9px]">Succeeded</Badge></TableCell></TableRow><TableRow><TableCell className="text-xs font-semibold">Lake Zone Campaign</TableCell><TableCell className="text-right"><Badge className="bg-amber-500 text-[9px]">Pending</Badge></TableCell></TableRow><TableRow><TableCell className="text-xs font-semibold">Q3 Ad Expenditure</TableCell><TableCell className="text-right"><Badge variant="destructive" className="text-[9px]">Unsuccess</Badge></TableCell></TableRow></TableBody></Table>
                             <div className="bg-indigo-600 text-white p-4 rounded-xl flex items-center justify-between"><div className="flex items-center gap-3"><BarChart3/><div><p className="text-[10px] opacity-70 uppercase font-bold">Projected Efficiency</p><p className="font-black text-xl">+18%</p></div></div><CheckCircle2 className="h-8 w-8 opacity-20"/></div>
                        </TabsContent>

                        <TabsContent value="finance" className="space-y-6">
                             <div className="grid grid-cols-2 gap-4">
                                <Card className="p-4 bg-green-50/50 border-green-200 shadow-sm"><p className="text-[10px] font-bold text-green-600 uppercase">Gross Income</p><p className="text-2xl font-black text-green-700">18.4M</p><p className="text-[9px] text-green-600">+4% vs last week</p></Card>
                                <Card className="p-4 bg-red-50/50 border-red-200 shadow-sm"><p className="text-[10px] font-bold text-red-600 uppercase">Net Expense</p><p className="text-2xl font-black text-red-700">5.2M</p><p className="text-[9px] text-red-600">-2% budget saved</p></Card>
                             </div>
                             <Tabs defaultValue="inc-breakdown">
                                <TabsList className="w-full bg-white border rounded-lg h-10"><TabsTrigger value="inc-breakdown" className="w-1/2">Income Breakdown</TabsTrigger><TabsTrigger value="exp-breakdown" className="w-1/2">Expense Breakdown</TabsTrigger></TabsList>
                                <TabsContent value="inc-breakdown" className="mt-4"><Table className="bg-white rounded-lg border shadow-sm"><TableBody><TableRow><TableCell className="text-xs font-medium">Retail Sales</TableCell><TableCell className="text-xs text-right font-mono font-bold">12.5M</TableCell></TableRow><TableRow><TableCell className="text-xs font-medium">Service Fees</TableCell><TableCell className="text-xs text-right font-mono font-bold">5.9M</TableCell></TableRow></TableBody></Table></TabsContent>
                                <TabsContent value="exp-breakdown" className="mt-4"><Table className="bg-white rounded-lg border shadow-sm"><TableBody><TableRow><TableCell className="text-xs font-medium">Inventory Restock</TableCell><TableCell className="text-xs text-right font-mono font-bold">4.1M</TableCell></TableRow><TableRow><TableCell className="text-xs font-medium">Marketing</TableCell><TableCell className="text-xs text-right font-mono font-bold">1.1M</TableCell></TableRow></TableBody></Table></TabsContent>
                             </Tabs>
                        </TabsContent>
                    </ScrollArea>
                </Tabs>
            </SheetContent>
        </Sheet>
    )
}
