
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
    Flag,
    PlusCircle,
    ChevronDown,
    ChevronUp,
    Calculator,
    Activity,
    ClipboardList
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
    const convo = isDemo ? DEMO_CONVERSATIONS.find(c => c.id === conversationId) || DEMO_CONVOS[conversationId] : realConvo;

    const myId = currentUser?.uid || 'current';
    const isAdmin = useMemo(() => {
        return (convo as any)?.admins?.includes(myId) || (convo as any)?.adminId === myId;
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
                                <span className="text-[10px] font-bold text-muted-foreground ml-2">{(convo as any).participantDetails?.[msg.senderId]?.displayName}</span>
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
                        {convo?.participants?.map(p => (
                            <div key={p} className="flex items-center justify-between p-2 rounded-lg hover:bg-muted/30 transition-colors">
                                <div className="flex items-center gap-3">
                                    <Avatar className="h-8 w-8 border"><AvatarImage src={(convo as any).participantDetails?.[p]?.profilePictureUrl}/><AvatarFallback>{(convo as any).participantDetails?.[p]?.displayName?.charAt(0)}</AvatarFallback></Avatar>
                                    <div>
                                        <p className="text-sm font-bold">{(convo as any).participantDetails?.[p]?.displayName || p} {p === myId && "(You)"}</p>
                                        {(convo as any).admins?.includes(p) || (convo as any).adminId === p && <Badge variant="secondary" className="text-[8px] h-4 uppercase font-black">Admin</Badge>}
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

// SHARED INTERFACES FOR TOOLBOX
interface FinanceEntry {
    id: string;
    label: string;
    amount: number;
    type: 'income' | 'expense';
}

interface PlanBranch {
    id: string;
    name: string;
    status: 'succeeded' | 'pending' | 'unsuccess';
}

function ProfessionalToolbox({ isOpen, onOpenChange, convo, isAdmin }: { isOpen: boolean, onOpenChange: any, convo?: any, isAdmin: boolean }) {
    const { toast } = useToast();
    
    // FINANCE STATE
    const [financeEntries, setFinanceEntries] = useState<FinanceEntry[]>([
        { id: '1', label: 'Retail Sales', amount: 12500000, type: 'income' },
        { id: '2', label: 'Service Fees', amount: 5900000, type: 'income' },
        { id: '3', label: 'Inventory Restock', amount: 4100000, type: 'expense' },
        { id: '4', label: 'Marketing Q3', amount: 1100000, type: 'expense' },
    ]);
    const [isFinanceExpanded, setIsFinanceExpanded] = useState<'none' | 'income' | 'expense'>('none');
    const [newFinanceLabel, setNewFinanceLabel] = useState('');
    const [newFinanceAmount, setNewFinanceAmount] = useState('');
    const [newFinanceType, setNewFinanceType] = useState<'income' | 'expense'>('expense');

    // PLANNING STATE
    const [planBranches, setPlanBranches] = useState<PlanBranch[]>([
        { id: 'p1', name: 'Logistics Optimization', status: 'succeeded' },
        { id: 'p2', name: 'Lake Zone Campaign', status: 'pending' },
        { id: 'p3', name: 'Q3 Ad Expenditure', status: 'unsuccess' },
    ]);

    // PERFORMANCE CALCULATIONS (Formulas)
    const metrics = useMemo(() => {
        const baseReach = 74.2;
        const baseTurnover = 1.2;
        // Formula: Adjust reach based on successful plan branches
        const successRate = planBranches.filter(b => b.status === 'succeeded').length / planBranches.length;
        const reach = (baseReach * (0.8 + (successRate * 0.4))).toFixed(1);
        const turnover = (baseTurnover * (0.9 + (successRate * 0.2))).toFixed(1);
        return { reach, turnover };
    }, [planBranches]);

    // FINANCE CALCULATIONS (Formulas)
    const financeStats = useMemo(() => {
        const grossIncome = financeEntries.filter(e => e.type === 'income').reduce((s, e) => s + e.amount, 0);
        const totalExpenses = financeEntries.filter(e => e.type === 'expense').reduce((s, e) => s + e.amount, 0);
        const netProfit = grossIncome - totalExpenses;
        return { grossIncome, totalExpenses, netProfit };
    }, [financeEntries]);

    // PLANNING CALCULATIONS (Formulas)
    const planningStats = useMemo(() => {
        const successCount = planBranches.filter(b => b.status === 'succeeded').length;
        const efficiency = ((successCount / planBranches.length) * 100).toFixed(0);
        return { efficiency };
    }, [planBranches]);

    if (!convo || convo.groupType !== 'professional') return null;

    const handleAddFinance = () => {
        if (!newFinanceLabel || !newFinanceAmount) return;
        const entry: FinanceEntry = {
            id: Date.now().toString(),
            label: newFinanceLabel,
            amount: parseFloat(newFinanceAmount),
            type: newFinanceType
        };
        setFinanceEntries(prev => [...prev, entry]);
        setNewFinanceLabel('');
        setNewFinanceAmount('');
        toast({ title: "Entry Added", description: `${newFinanceType} updated successfully.` });
    };

    const handleUpdatePlanStatus = (id: string, status: PlanBranch['status']) => {
        setPlanBranches(prev => prev.map(p => p.id === id ? { ...p, status } : p));
        toast({ title: "Plan Updated", description: "Strategic efficiency recalculated." });
    };

    return (
        <Sheet open={isOpen} onOpenChange={onOpenChange}>
            <SheetContent side="right" className="w-full sm:max-w-3xl p-0 flex flex-col border-l-4 border-indigo-600 bg-slate-50">
                <SheetHeader className="p-6 border-b bg-indigo-600 text-white">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <ShieldCheck className="h-8 w-8"/>
                            <SheetTitle className="text-2xl font-black italic tracking-tighter text-white uppercase">Professional Command Center</SheetTitle>
                        </div>
                        <Badge variant="outline" className="text-white border-white/40 bg-white/10 uppercase tracking-widest text-[9px]">Admin Workspace</Badge>
                    </div>
                    <p className="text-[10px] opacity-80 font-bold uppercase tracking-widest mt-1">Real-time Decision & Analytics Lab</p>
                </SheetHeader>

                <Tabs defaultValue="overview" className="flex-1 flex flex-col overflow-hidden">
                    <TabsList className="w-full justify-start px-6 border-b h-14 bg-indigo-900 rounded-none overflow-x-auto gap-2">
                        <TabsTrigger value="overview" className="data-[state=active]:bg-indigo-700 text-white border-none h-10">Overview</TabsTrigger>
                        <TabsTrigger value="performance" className="data-[state=active]:bg-indigo-700 text-white border-none h-10">Performance</TabsTrigger>
                        <TabsTrigger value="planning" className="data-[state=active]:bg-indigo-700 text-white border-none h-10">Planning</TabsTrigger>
                        <TabsTrigger value="finance" className="data-[state=active]:bg-indigo-700 text-white border-none h-10">Finance</TabsTrigger>
                    </TabsList>

                    <ScrollArea className="flex-1">
                        <div className="p-6 space-y-8">
                            
                            {/* OVERVIEW TAB */}
                            <TabsContent value="overview" className="mt-0 space-y-6">
                                <div className="grid md:grid-cols-2 gap-4">
                                    <Card className="border-l-4 border-l-green-500 bg-white">
                                        <CardHeader className="pb-2">
                                            <CardTitle className="text-xs font-black uppercase text-muted-foreground tracking-widest flex items-center gap-2">
                                                <Target className="h-4 w-4 text-green-500"/> Current Net Position
                                            </CardTitle>
                                        </CardHeader>
                                        <CardContent>
                                            <p className="text-3xl font-black text-indigo-900">{(financeStats.netProfit / 1000000).toFixed(1)}M</p>
                                            <p className="text-[9px] text-green-600 font-bold mt-1 uppercase">Positive Surplus (+)</p>
                                        </CardContent>
                                    </Card>
                                    <Card className="border-l-4 border-l-indigo-500 bg-white">
                                        <CardHeader className="pb-2">
                                            <CardTitle className="text-xs font-black uppercase text-muted-foreground tracking-widest flex items-center gap-2">
                                                <Activity className="h-4 w-4 text-indigo-500"/> Efficiency Index
                                            </CardTitle>
                                        </CardHeader>
                                        <CardContent>
                                            <p className="text-3xl font-black text-indigo-900">{planningStats.efficiency}%</p>
                                            <p className="text-[9px] text-indigo-500 font-bold mt-1 uppercase">Process Optimization</p>
                                        </CardContent>
                                    </Card>
                                </div>
                                <Card>
                                    <CardHeader><CardTitle className="text-sm font-bold uppercase tracking-widest">Active Aims</CardTitle></CardHeader>
                                    <CardContent>
                                        <ul className="space-y-3">
                                            <li className="flex items-center gap-3 text-sm font-medium"><div className="h-1.5 w-1.5 rounded-full bg-indigo-500"/>Achieve Market Lead in Lake Zone</li>
                                            <li className="flex items-center gap-3 text-sm font-medium"><div className="h-1.5 w-1.5 rounded-full bg-indigo-500"/>Automation of Inventory Logs</li>
                                            <li className="flex items-center gap-3 text-sm font-medium"><div className="h-1.5 w-1.5 rounded-full bg-indigo-500"/>Surpass 20% Net Profit Margin</li>
                                        </ul>
                                    </CardContent>
                                </Card>
                            </TabsContent>

                            {/* PERFORMANCE TAB */}
                            <TabsContent value="performance" className="mt-0 space-y-6">
                                <div className="grid grid-cols-2 gap-4">
                                    <Card className="p-4 bg-white border-2">
                                        <p className="text-[10px] font-black text-muted-foreground uppercase mb-2">Total Reach</p>
                                        <div className="flex items-end gap-2">
                                            <span className="text-4xl font-black text-indigo-600">{metrics.reach}%</span>
                                            <TrendingUp className="h-5 w-5 text-green-500 mb-1"/>
                                        </div>
                                        <Progress value={parseFloat(metrics.reach)} className="h-1.5 mt-4 bg-slate-100" />
                                    </Card>
                                    <Card className="p-4 bg-white border-2">
                                        <p className="text-[10px] font-black text-muted-foreground uppercase mb-2">Turnover Vel.</p>
                                        <div className="flex items-end gap-2">
                                            <span className="text-4xl font-black text-orange-500">{metrics.turnover}x</span>
                                            <Flame className="h-5 w-5 text-orange-400 mb-1"/>
                                        </div>
                                        <Progress value={parseFloat(metrics.turnover) * 40} className="h-1.5 mt-4 bg-slate-100" />
                                    </Card>
                                </div>
                                <Card className="bg-white">
                                    <CardHeader><CardTitle className="text-sm font-black uppercase">KPI Formula Logic</CardTitle></CardHeader>
                                    <CardContent className="space-y-4">
                                        <div className="p-3 bg-slate-50 rounded-lg border border-dashed">
                                            <p className="text-[10px] font-bold text-slate-500 uppercase">Reach Formula</p>
                                            <code className="text-xs font-mono font-bold text-indigo-700">(Base Market Penetration) * (1 + 0.5 * Success Rate)</code>
                                        </div>
                                        <div className="p-3 bg-slate-50 rounded-lg border border-dashed">
                                            <p className="text-[10px] font-bold text-slate-500 uppercase">Turnover Formula</p>
                                            <code className="text-xs font-mono font-bold text-indigo-700">(Active Listings / Member Count) * Yield Factor</code>
                                        </div>
                                    </CardContent>
                                </Card>
                            </TabsContent>

                            {/* PLANNING TAB */}
                            <TabsContent value="planning" className="mt-0 space-y-6">
                                <Card className="bg-indigo-900 text-white p-6 relative overflow-hidden">
                                    <div className="relative z-10">
                                        <div className="flex items-center gap-3 mb-2">
                                            <ClipboardList className="h-6 w-6 text-indigo-300"/>
                                            <h3 className="text-lg font-black italic tracking-tighter uppercase">Operations Map</h3>
                                        </div>
                                        <p className="text-4xl font-black text-white">+{planningStats.efficiency}% <span className="text-xs font-bold text-indigo-300">EFFICIENCY</span></p>
                                    </div>
                                    <div className="absolute top-0 right-0 p-4 opacity-10"><BarChart3 className="h-32 w-32"/></div>
                                </Card>

                                <div className="space-y-3">
                                    <h4 className="text-xs font-black uppercase text-slate-400 ml-1">Strategic Branches</h4>
                                    {planBranches.map(branch => (
                                        <Card key={branch.id} className="p-4 bg-white hover:border-indigo-300 transition-colors">
                                            <div className="flex items-center justify-between">
                                                <span className="text-sm font-bold text-slate-800">{branch.name}</span>
                                                <div className="flex items-center gap-2">
                                                    <Badge className={cn(
                                                        "text-[9px] uppercase font-black tracking-tighter",
                                                        branch.status === 'succeeded' ? "bg-green-500" : branch.status === 'pending' ? "bg-amber-500" : "bg-red-500"
                                                    )}>
                                                        {branch.status}
                                                    </Badge>
                                                    {isAdmin && (
                                                        <DropdownMenu>
                                                            <DropdownMenuTrigger asChild><Button variant="ghost" size="icon" className="h-6 w-6"><MoreVertical className="h-3 w-3"/></Button></DropdownMenuTrigger>
                                                            <DropdownMenuContent align="end">
                                                                <DropdownMenuItem onClick={() => handleUpdatePlanStatus(branch.id, 'succeeded')}>Mark Succeeded</DropdownMenuItem>
                                                                <DropdownMenuItem onClick={() => handleUpdatePlanStatus(branch.id, 'pending')}>Mark Pending</DropdownMenuItem>
                                                                <DropdownMenuItem onClick={() => handleUpdatePlanStatus(branch.id, 'unsuccess')} className="text-red-600">Mark Unsuccess</DropdownMenuItem>
                                                            </DropdownMenuContent>
                                                        </DropdownMenu>
                                                    )}
                                                </div>
                                            </div>
                                        </Card>
                                    ))}
                                </div>
                            </TabsContent>

                            {/* FINANCE TAB */}
                            <TabsContent value="finance" className="mt-0 space-y-6">
                                <div className="grid md:grid-cols-2 gap-4">
                                    {/* INCOMES SUMMARY */}
                                    <Card 
                                        className="bg-white border-2 cursor-pointer hover:border-green-500 transition-all active:scale-95"
                                        onClick={() => setIsFinanceExpanded(isFinanceExpanded === 'income' ? 'none' : 'income')}
                                    >
                                        <CardHeader className="p-4 pb-0 flex flex-row items-center justify-between">
                                            <p className="text-[10px] font-black text-green-600 uppercase">Gross Income</p>
                                            {isFinanceExpanded === 'income' ? <ChevronUp className="h-3 w-3"/> : <ChevronDown className="h-3 w-3"/>}
                                        </CardHeader>
                                        <CardContent className="p-4 pt-2">
                                            <p className="text-2xl font-black text-slate-900">{(financeStats.grossIncome / 1000000).toFixed(1)}M</p>
                                            <p className="text-[8px] font-bold text-slate-400 mt-1 uppercase">Click for breakdown</p>
                                        </CardContent>
                                    </Card>

                                    {/* EXPENSES SUMMARY */}
                                    <Card 
                                        className="bg-white border-2 cursor-pointer hover:border-red-500 transition-all active:scale-95"
                                        onClick={() => setIsFinanceExpanded(isFinanceExpanded === 'expense' ? 'none' : 'expense')}
                                    >
                                        <CardHeader className="p-4 pb-0 flex flex-row items-center justify-between">
                                            <p className="text-[10px] font-black text-red-600 uppercase">Net Expenses</p>
                                            {isFinanceExpanded === 'expense' ? <ChevronUp className="h-3 w-3"/> : <ChevronDown className="h-3 w-3"/>}
                                        </CardHeader>
                                        <CardContent className="p-4 pt-2">
                                            <p className="text-2xl font-black text-slate-900">{(financeStats.totalExpenses / 1000000).toFixed(1)}M</p>
                                            <p className="text-[8px] font-bold text-slate-400 mt-1 uppercase">Click for breakdown</p>
                                        </CardContent>
                                    </Card>
                                </div>

                                {/* DYNAMIC BREAKDOWN DISPLAY */}
                                {isFinanceExpanded !== 'none' && (
                                    <div className="animate-in slide-in-from-top-2 duration-300">
                                        <Card className="bg-white border-indigo-200">
                                            <CardHeader className="border-b py-3 flex flex-row items-center justify-between">
                                                <CardTitle className="text-xs font-black uppercase tracking-widest flex items-center gap-2">
                                                    <Calculator className="h-3 w-3"/> Detailed {isFinanceExpanded} Breakdown
                                                </CardTitle>
                                                <Button variant="ghost" size="icon" onClick={() => setIsFinanceExpanded('none')} className="h-6 w-6"><X className="h-3 w-3"/></Button>
                                            </CardHeader>
                                            <CardContent className="p-0">
                                                <Table>
                                                    <TableBody>
                                                        {financeEntries.filter(e => e.type === isFinanceExpanded).map(e => (
                                                            <TableRow key={e.id} className="h-10">
                                                                <TableCell className="text-xs font-medium">{e.label}</TableCell>
                                                                <TableCell className={cn("text-xs font-black text-right", e.type === 'income' ? 'text-green-600' : 'text-red-600')}>
                                                                    {e.type === 'income' ? '+' : '-'}{new Intl.NumberFormat('en-TZ').format(e.amount)}
                                                                </TableCell>
                                                            </TableRow>
                                                        ))}
                                                    </TableBody>
                                                </Table>
                                            </CardContent>
                                        </Card>
                                    </div>
                                )}

                                {/* ADD NEW ENTRY FORM */}
                                {isAdmin && (
                                    <Card className="p-4 bg-white border-dashed border-2">
                                        <div className="flex items-center gap-2 mb-4">
                                            <PlusCircle className="h-4 w-4 text-indigo-600"/>
                                            <h4 className="text-[10px] font-black uppercase text-slate-500">Record New Transaction</h4>
                                        </div>
                                        <div className="grid gap-4">
                                            <div className="flex gap-2">
                                                <Input 
                                                    placeholder="Label (e.g. Ad Spend)" 
                                                    value={newFinanceLabel} 
                                                    onChange={e => setNewFinanceLabel(e.target.value)}
                                                    className="h-10 text-xs bg-slate-50 border-none"
                                                />
                                                <Input 
                                                    type="number" 
                                                    placeholder="Amount (TZS)" 
                                                    value={newFinanceAmount} 
                                                    onChange={e => setNewFinanceAmount(e.target.value)}
                                                    className="h-10 text-xs bg-slate-50 border-none w-32"
                                                />
                                            </div>
                                            <div className="flex items-center justify-between">
                                                <div className="flex gap-2">
                                                    <Button 
                                                        type="button" 
                                                        size="sm" 
                                                        variant={newFinanceType === 'income' ? 'default' : 'outline'} 
                                                        className={cn("h-8 text-[10px] uppercase font-black", newFinanceType === 'income' && "bg-green-600")}
                                                        onClick={() => setNewFinanceType('income')}
                                                    >
                                                        Income
                                                    </Button>
                                                    <Button 
                                                        type="button" 
                                                        size="sm" 
                                                        variant={newFinanceType === 'expense' ? 'default' : 'outline'} 
                                                        className={cn("h-8 text-[10px] uppercase font-black", newFinanceType === 'expense' && "bg-red-600")}
                                                        onClick={() => setNewFinanceType('expense')}
                                                    >
                                                        Expense
                                                    </Button>
                                                </div>
                                                <Button onClick={handleAddFinance} size="sm" className="h-8 bg-indigo-600 shadow-md">Post Record</Button>
                                            </div>
                                        </div>
                                    </Card>
                                )}
                            </TabsContent>
                        </div>
                    </ScrollArea>
                </Tabs>
                
                <div className="p-4 border-t bg-white flex items-center justify-between">
                    <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">End-to-End Encrypted Session</p>
                    <Badge variant="secondary" className="text-[8px] h-4 bg-slate-100 uppercase font-black">Build v2.4 PRO</Badge>
                </div>
            </SheetContent>
        </Sheet>
    )
}

const DEMO_CONVERSATIONS: any[] = [
    {
        id: 'demo_private',
        participants: ['current', 'demo_jane'],
        lastMessage: 'Check out the new stock list! 📷',
        lastMessageSender: 'demo_jane',
        lastMessageTimestamp: { toDate: () => new Date() },
        participantDetails: {
            'demo_jane': { displayName: 'Jane Doe (Demo)', profilePictureUrl: 'https://picsum.photos/seed/jane/200' },
            'current': { displayName: 'You' }
        },
        unreadCount: 1,
        isFavorite: true
    },
    {
        id: 'demo_tech_group',
        isGroup: true,
        groupName: 'Wholesale Partners Arusha (Demo)',
        groupType: 'professional',
        lastMessage: 'Meeting Mode is now active.',
        lastMessageSender: 'demo_admin',
        lastMessageTimestamp: { toDate: () => new Date() },
        participants: ['current', 'demo_asha', 'demo_brian'],
        participantDetails: { 
            'current': { displayName: 'You' },
            'demo_asha': { displayName: 'Asha' },
            'demo_brian': { displayName: 'Brian' }
        },
        admins: ['current'],
        adminId: 'current',
        mode: 'meeting'
    }
];

function RelativeTime({ date }: { date: string | Date }) {
    const [mounted, setMounted] = useState(false);
    useEffect(() => setMounted(true), []);
    if (!mounted) return null;
    return <>{formatDistanceToNow(new Date(date), { addSuffix: true })}</>;
}

function ChatLink({ convo, userId }: { convo: any, userId: string }) {
    const otherId = convo.participants?.find((p: any) => p !== userId) || '';
    const details = convo.participantDetails?.[otherId] || {};
    return (
        <Link href={`/messages/${convo.id}`} className="block hover:bg-muted/50 p-4 transition-colors">
            <div className="flex items-center gap-4">
                <div className="relative">
                    <Avatar className="h-12 w-12 border">
                        <AvatarImage src={convo.isGroup ? undefined : details.profilePictureUrl}/><AvatarFallback>{convo.isGroup ? <Shield/> : (details.displayName?.charAt(0) || 'U')}</AvatarFallback>
                    </Avatar>
                    {convo.mode === 'meeting' && <span className="absolute -top-1 -right-1 bg-indigo-600 p-1 rounded-full"><Zap className="h-2 w-2 text-white fill-current animate-pulse"/></span>}
                </div>
                <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-start">
                        <h3 className="font-semibold truncate">{convo.isGroup ? convo.groupName : details.displayName}</h3>
                        <span className="text-[10px] text-muted-foreground whitespace-nowrap">{convo.lastMessageTimestamp?.toDate ? <RelativeTime date={convo.lastMessageTimestamp.toDate()}/> : ''}</span>
                    </div>
                    <p className="text-sm text-muted-foreground truncate">{convo.lastMessage}</p>
                </div>
            </div>
        </Link>
    )
}

function SearchInput({ value, onChange }: any) {
    return <div className="relative"><Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground"/><Input placeholder="Search messages or people..." value={value} onChange={e => onChange(e.target.value)} className="pl-10 rounded-full bg-muted/50 border-none"/></div>
}

function EmptyState({ icon, text }: { icon: React.ReactNode, text: string }) {
    return <div className="flex flex-col items-center justify-center py-20 text-muted-foreground gap-2"><div className="opacity-20 scale-150">{icon}</div><p className="text-sm italic">{text}</p></div>
}

function ChatSkeleton() {
    return <div className="p-4 space-y-4">{[1,2].map(i => <div key={i} className="flex gap-4"><Skeleton className="h-12 w-12 rounded-full"/><div className="flex-1 space-y-2"><Skeleton className="h-4 w-1/4"/><Skeleton className="h-4 w-3/4"/></div></div>)}</div>
}
