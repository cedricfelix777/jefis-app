'use client';

import React, { useState, useEffect, useRef, useMemo, type FormEvent, type TouchEvent } from 'react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useCollection, useDoc, useFirebase, useMemoFirebase } from '@/firebase';
import { addDocumentNonBlocking, setDocumentNonBlocking, updateDocumentNonBlocking } from '@/firebase/non-blocking-updates';
import { cn } from '@/lib/utils';
import { collection, doc, orderBy, query, serverTimestamp, arrayUnion, Timestamp, where, arrayRemove } from 'firebase/firestore';
import { format, differenceInSeconds } from 'date-fns';
import { 
    ArrowLeft, 
    Send, 
    Smile, 
    Users, 
    MapPin, 
    ImageIcon, 
    X, 
    MoreVertical, 
    Trash2, 
    Search, 
    User, 
    Flag, 
    FolderOpen,
    LogOut,
    Shield,
    Video,
    Clock,
    Zap,
    MessageCircle,
    Info,
    MoreHorizontal,
    Briefcase,
    Target,
    CheckCircle2,
    Reply,
    Gamepad2,
    Hash,
    Scissors,
    ShoppingBag,
    ImagePlus,
    UserCheck,
    UserMinus,
    ShieldCheck,
    Loader2
} from 'lucide-react';
import { useRouter, notFound } from 'next/navigation';
import { useToast } from '@/hooks/use-toast';
import Image from 'next/image';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
    DropdownMenuSeparator,
    DropdownMenuLabel,
} from "@/components/ui/dropdown-menu";
import { ReportDialog } from '@/components/report-dialog';
import { Badge } from '@/components/ui/badge';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogFooter,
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

type Message = {
    id: string;
    text?: string;
    senderId: string;
    timestamp: any;
    mediaUrl?: string;
    mediaType?: string;
    mediaMetadata?: {
        name: string;
        size: number;
    },
    readBy?: string[];
    replyToId?: string;
    listingId?: string;
};

type UserProfile = {
    id: string;
    displayName: string;
    profilePictureUrl?: string;
    phoneNumber?: string;
    email?: string;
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
        { id: 'm1', text: 'Hello! I saw your listing for the Pixel 8 Pro.', senderId: 'current', timestamp: { toDate: () => new Date(Date.now() - 3600000) }, readBy: ['demo_jane'] },
        { id: 'm2', text: 'Hi! Yes, it is still available. Here is the latest stock list.', senderId: 'demo_jane', timestamp: { toDate: () => new Date(Date.now() - 3000000) }, readBy: ['current'] },
        { id: 'm3', mediaUrl: 'https://picsum.photos/seed/stock/800/600', mediaType: 'image/jpeg', senderId: 'demo_jane', timestamp: { toDate: () => new Date(Date.now() - 2900000) }, readBy: ['current'] },
        { id: 'm4', text: 'Check out the new stock list! 📷', senderId: 'demo_jane', timestamp: { toDate: () => new Date() }, readBy: [] }
    ],
    'demo_tech_group': [
        { id: 'gm1', text: 'Has everyone reviewed the Q3 goals?', senderId: 'demo_asha', timestamp: { toDate: () => new Date(Date.now() - 5000000) } },
        { id: 'gm2', text: 'Yes, looking good.', senderId: 'demo_brian', timestamp: { toDate: () => new Date(Date.now() - 4000000) } },
        { id: 'gm3', text: 'Starting meeting now.', senderId: 'demo_admin', timestamp: { toDate: () => new Date(Date.now() - 1200000) } }
    ]
};

export default function ConversationPage(props: { params: Promise<{ conversationId: string }> }) {
    const { conversationId } = React.use(props.params);
    const router = useRouter();
    const { toast } = useToast();
    const { firestore, user: currentUser } = useFirebase();
    
    const [messageText, setMessageText] = useState('');
    const [searchQuery, setSearchQuery] = useState('');
    const [isSearching, setIsSearching] = useState(false);
    const [isReportDialogOpen, setIsReportDialogOpen] = useState(false);
    const [isMembersDialogOpen, setIsMembersDialogOpen] = useState(false);
    const [isMediaDocsOpen, setIsMediaDocsOpen] = useState(false);
    const [isToolboxOpen, setIsToolboxOpen] = useState(false);
    const [isGalleryPickerOpen, setIsGalleryPickerOpen] = useState(false);
    const [isLeaveGroupOpen, setIsLeaveGroupOpen] = useState(false);
    const [replyingTo, setReplyingTo] = useState<Message | null>(null);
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

    const otherUserId = useMemo(() => {
        if (!currentUser || convo?.isGroup) return isDemo ? 'demo_jane' : null;
        const participants = conversationId.split('_');
        return participants.find(p => p !== currentUser.uid) || (isDemo ? 'demo_jane' : null);
    }, [conversationId, currentUser, convo?.isGroup, isDemo]);

    const otherUserDocRef = useMemoFirebase(() => {
        if (!firestore || !otherUserId || isDemo) return null;
        return doc(firestore, 'users', otherUserId);
    }, [firestore, otherUserId, isDemo]);

    const { data: realOtherUser } = useDoc<UserProfile>(otherUserDocRef);
    const otherUser = isDemo ? { id: 'demo_jane', displayName: 'Jane Doe (Demo)', profilePictureUrl: 'https://picsum.photos/seed/jane/200' } : realOtherUser;

    const messagesCollectionRef = useMemoFirebase(() => {
        if (!firestore || isDemo) return null;
        return collection(firestore, 'chats', conversationId, 'messages');
    }, [firestore, conversationId, isDemo]);

    const messagesQuery = useMemoFirebase(() => {
        if (!messagesCollectionRef) return null;
        return query(messagesCollectionRef, orderBy('timestamp', 'asc'));
    }, [messagesCollectionRef]);

    const { data: realMessages, isLoading } = useCollection<Message>(messagesQuery);
    const allMessages = isDemo ? DEMO_MESSAGES[conversationId] || [] : realMessages;

    const filteredMessages = useMemo(() => {
        if (!allMessages) return [];
        if (!searchQuery.trim()) return allMessages;
        const term = searchQuery.toLowerCase();
        return allMessages.filter(msg => msg.text?.toLowerCase().includes(term));
    }, [allMessages, searchQuery]);

    useEffect(() => {
        if (scrollAreaRef.current && !isSearching) {
            scrollAreaRef.current.scrollTo({ top: scrollAreaRef.current.scrollHeight, behavior: 'auto' });
        }
    }, [filteredMessages, isSearching]);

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

    const handleSendMessage = (e?: FormEvent<HTMLFormElement>) => {
        e?.preventDefault();
        const trimmed = messageText.trim();
        if (isDemo) {
            toast({ title: "Demo Mode", description: "Simulation only." });
            setMessageText('');
            return;
        }
        if (!trimmed || !currentUser || !messagesCollectionRef) return;
        addDocumentNonBlocking(messagesCollectionRef, {
            text: trimmed,
            senderId: currentUser.uid,
            timestamp: serverTimestamp(),
            readBy: [currentUser.uid],
            replyToId: replyingTo?.id
        });
        setMessageText('');
        setReplyingTo(null);
    };

    const handlePromoteAdmin = (uid: string) => {
        if (isDemo) return toast({ title: "Demo Mode" });
        if (!isAdmin || !firestore) return;
        updateDocumentNonBlocking(doc(firestore, 'chats', conversationId), { admins: arrayUnion(uid) });
        toast({ title: "Admin Promoted" });
    };

    const handleRemoveMember = (uid: string) => {
        if (isDemo) return toast({ title: "Demo Mode" });
        if (!isAdmin || !firestore) return;
        updateDocumentNonBlocking(doc(firestore, 'chats', conversationId), { 
            participants: arrayRemove(uid),
            admins: arrayRemove(uid)
        });
        toast({ title: "Member Removed" });
    };

    const toggleMode = (mode: 'discussion' | 'meeting') => {
        if (isDemo) return toast({ title: "Demo Mode" });
        if (!isAdmin || !firestore) return;
        const updates: any = { mode };
        updates.meetingStartedAt = mode === 'meeting' ? serverTimestamp() : null;
        updateDocumentNonBlocking(doc(firestore, 'chats', conversationId), updates);
    };

    const headerTitle = convo?.isGroup ? (convo.groupName || 'Group Chat') : (otherUser?.displayName || 'Chat');
    const isMeeting = convo?.mode === 'meeting';

    return (
        <div className={cn("container max-w-2xl mx-auto p-0 flex flex-col h-full", isMeeting ? "bg-indigo-950/10" : "bg-background")}>
            {convo?.isGroup && convo.groupType === 'professional' && isMeeting && (
                <div className="bg-indigo-600 text-white px-4 py-1.5 flex items-center justify-between">
                    <div className="flex items-center gap-2"><div className="h-2 w-2 bg-red-500 rounded-full animate-pulse"/><span className="text-[10px] font-bold uppercase tracking-widest">Meeting Live</span></div>
                    <div className="font-mono text-xs">{meetingDuration}</div>
                </div>
            )}
            <header className={cn("flex items-center gap-4 py-4 border-b sticky top-0 z-10 px-4", isMeeting ? "bg-indigo-900 text-white border-indigo-800" : "bg-background border-border")}>
                {isSearching ? (
                    <div className="flex items-center gap-2 w-full">
                        <Button variant="ghost" size="icon" onClick={() => { setIsSearching(false); setSearchQuery(''); }}><ArrowLeft /></Button>
                        <Input placeholder="Search..." value={searchQuery} onChange={e => setSearchQuery(e.target.value)} className="rounded-full bg-muted/50 border-none" autoFocus />
                    </div>
                ) : (
                    <>
                        <Button variant="ghost" size="icon" onClick={() => router.back()} className={isMeeting ? "text-white" : ""}><ArrowLeft /></Button>
                        <Avatar><AvatarImage src={convo?.isGroup ? convo.groupAvatar : otherUser?.profilePictureUrl} /><AvatarFallback>{headerTitle?.charAt(0)}</AvatarFallback></Avatar>
                        <div className="flex-1">
                            <h2 className="font-semibold text-lg line-clamp-1">{headerTitle}</h2>
                            <p className={cn("text-[10px]", isMeeting ? "text-indigo-300" : "text-green-500")}>{convo?.isGroup ? `${convo.participants.length} members` : 'Online'}</p>
                        </div>
                        <div className="flex items-center gap-1">
                            <DropdownMenu>
                                <DropdownMenuTrigger asChild><Button variant="ghost" size="icon" className={isMeeting ? "text-white" : ""}><Gamepad2 className="h-5 w-5"/></Button></DropdownMenuTrigger>
                                <DropdownMenuContent align="end"><DropdownMenuItem onClick={() => router.push('/gaming/rps')}><Scissors className="mr-2 h-4 w-4"/> Rock Paper Scissors</DropdownMenuItem><DropdownMenuItem onClick={() => router.push('/gaming/tictactoe')}><Hash className="mr-2 h-4 w-4"/> X and O</DropdownMenuItem></DropdownMenuContent>
                            </DropdownMenu>
                            <Button variant="ghost" size="icon" onClick={() => setIsToolboxOpen(true)} className={isMeeting ? "text-white" : ""}><Briefcase className="h-5 w-5"/></Button>
                            <DropdownMenu>
                                <DropdownMenuTrigger asChild><Button variant="ghost" size="icon" className={isMeeting ? "text-white" : ""}><MoreVertical className="h-5 w-5"/></Button></DropdownMenuTrigger>
                                <DropdownMenuContent align="end">
                                    <DropdownMenuItem onClick={() => setIsSearching(true)}><Search className="mr-2 h-4 w-4"/> Search</DropdownMenuItem>
                                    {isAdmin && convo?.isGroup && (
                                        <>
                                            <DropdownMenuSeparator/>
                                            <DropdownMenuItem onClick={() => toggleMode('meeting')}><Zap className="mr-2 h-4 w-4"/> Meeting Mode</DropdownMenuItem>
                                            <DropdownMenuItem onClick={() => toggleMode('discussion')}><MessageCircle className="mr-2 h-4 w-4"/> Discussion Mode</DropdownMenuItem>
                                        </>
                                    )}
                                    <DropdownMenuItem onClick={() => setIsMembersDialogOpen(true)}><Users className="mr-2 h-4 w-4"/> Members</DropdownMenuItem>
                                    <DropdownMenuItem onClick={() => setIsLeaveGroupOpen(true)} className="text-destructive"><LogOut className="mr-2 h-4 w-4"/> Leave</DropdownMenuItem>
                                </DropdownMenuContent>
                            </DropdownMenu>
                        </div>
                    </>
                )}
            </header>

            <ScrollArea className="flex-1 my-4" ref={scrollAreaRef}>
                <div className="space-y-4 px-4 pb-4">
                    {filteredMessages.map(msg => (
                        <MessageBubble key={msg.id} message={msg} isOwn={msg.senderId === myId} isMeeting={isMeeting} onReply={setReplyingTo}/>
                    ))}
                </div>
            </ScrollArea>

            <footer className={cn("py-4 sticky bottom-0 px-4 border-t", isMeeting ? "bg-indigo-900" : "bg-background")}>
                <div className="flex items-center gap-1">
                    <Button variant="ghost" size="icon" className={isMeeting ? "text-white" : ""}><Smile/></Button>
                    <Input value={messageText} onChange={e => setMessageText(e.target.value)} placeholder="Message..." className={cn("rounded-full border-none", isMeeting ? "bg-indigo-800 text-white" : "bg-muted/50")} onKeyDown={e => e.key === 'Enter' && handleSendMessage()}/>
                    <Button size="icon" onClick={() => handleSendMessage()}><Send/></Button>
                </div>
            </footer>

            <ProfessionalToolbox isOpen={isToolboxOpen} onOpenChange={setIsToolboxOpen} convo={convo} isAdmin={isAdmin}/>
            
            <Dialog open={isMembersDialogOpen} onOpenChange={setIsMembersDialogOpen}>
                <DialogContent>
                    <DialogHeader><DialogTitle>Members</DialogTitle></DialogHeader>
                    <div className="space-y-4">
                        {convo?.participants.map(p => (
                            <div key={p} className="flex items-center justify-between">
                                <span className="text-sm font-semibold">{convo.participantDetails?.[p]?.displayName || p}</span>
                                {isAdmin && p !== myId && (
                                    <DropdownMenu>
                                        <DropdownMenuTrigger asChild><Button variant="ghost" size="icon"><MoreHorizontal/></Button></DropdownMenuTrigger>
                                        <DropdownMenuContent>
                                            <DropdownMenuItem onClick={() => handlePromoteAdmin(p)}><UserCheck className="mr-2 h-4 w-4"/> Make Admin</DropdownMenuItem>
                                            <DropdownMenuItem onClick={() => handleRemoveMember(p)} className="text-destructive"><UserMinus className="mr-2 h-4 w-4"/> Remove</DropdownMenuItem>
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
                    <DialogHeader><DialogTitle>Leave Group?</DialogTitle></DialogHeader>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setIsLeaveGroupOpen(false)}>Cancel</Button>
                        <Button variant="destructive" onClick={() => { if(!isDemo && currentUser && firestore) updateDocumentNonBlocking(doc(firestore, 'chats', conversationId), { participants: arrayRemove(currentUser.uid) }); router.push('/messages'); }}>Leave</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    )
}

function MessageBubble({ message, isOwn, isMeeting, onReply }: { message: Message, isOwn: boolean, isMeeting: boolean, onReply: any }) {
    return (
        <div className={cn("flex items-end gap-2", isOwn ? 'justify-end' : '')}>
            <div className={cn("rounded-2xl p-3 text-sm max-w-[80%]", isOwn ? (isMeeting ? 'bg-white text-indigo-900' : 'bg-primary text-primary-foreground') : (isMeeting ? 'bg-indigo-800 text-white' : 'bg-muted'))}>
                <p>{message.text}</p>
            </div>
        </div>
    )
}

function ProfessionalToolbox({ isOpen, onOpenChange, convo, isAdmin }: { isOpen: boolean, onOpenChange: any, convo?: any, isAdmin: boolean }) {
    const [certifying, setCertifying] = useState(false);
    if (!convo || convo.groupType !== 'professional') return null;

    return (
        <Sheet open={isOpen} onOpenChange={onOpenChange}>
            <SheetContent side="right" className="w-full sm:max-w-2xl p-0 flex flex-col">
                <SheetHeader className="p-6 border-b bg-indigo-50/50">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3"><ShieldCheck className="text-indigo-600"/><SheetTitle>Professional Toolbox</SheetTitle></div>
                        {isAdmin && <Button size="sm" variant="outline" onClick={() => { setCertifying(true); setTimeout(() => { setCertifying(false); }, 1000); }} disabled={certifying}>{certifying ? <Loader2 className="animate-spin h-3 w-3"/> : <CheckCircle2 className="h-3 w-3 mr-2"/>} Certify Data</Button>}
                    </div>
                </SheetHeader>
                <Tabs defaultValue="overview" className="flex-1">
                    <TabsList className="w-full justify-start px-6 border-b h-12 bg-transparent"><TabsTrigger value="overview">Overview</TabsTrigger><TabsTrigger value="performance">Performance</TabsTrigger><TabsTrigger value="planning">Planning</TabsTrigger><TabsTrigger value="finance">Finance</TabsTrigger></TabsList>
                    <ScrollArea className="flex-1 p-6">
                        <TabsContent value="overview" className="space-y-4">
                            <Card className="p-4 space-y-2"><div className="flex items-center gap-2 text-indigo-600 font-bold"><Target className="h-4 w-4"/>Company Aims</div><ul className="text-xs list-disc pl-4 text-muted-foreground"><li>Expand market reach by 25% this quarter</li><li>Optimize inventory turnover</li></ul></Card>
                            <Table className="border"><TableHeader><TableRow><TableHead className="text-[10px]">Segment</TableHead><TableHead className="text-[10px] text-right">Position</TableHead></TableRow></TableHeader><TableBody><TableRow><TableCell className="text-xs">Retail Hub</TableCell><TableCell className="text-xs text-right font-bold text-green-500">Leader</TableCell></TableRow></TableBody></Table>
                        </TabsContent>
                        <TabsContent value="performance" className="space-y-4">
                            <div className="grid grid-cols-2 gap-4"><Card className="p-3"><p className="text-[10px] uppercase">Market Reach</p><p className="text-xl font-black">74%</p><Progress value={74} className="h-1 mt-2"/></Card><Card className="p-3"><p className="text-[10px] uppercase">Turnover</p><p className="text-xl font-black">1.2x</p><Progress value={30} className="h-1 mt-2"/></Card></div>
                        </TabsContent>
                        <TabsContent value="planning" className="space-y-4">
                             <Table className="border"><TableHeader><TableRow><TableHead className="text-[10px]">Plan</TableHead><TableHead className="text-[10px] text-right">Status</TableHead></TableRow></TableHeader><TableBody><TableRow><TableCell className="text-xs">Q3 Expansion</TableCell><TableCell className="text-xs text-right"><Badge className="bg-green-500">Succeeded</Badge></TableCell></TableRow><TableRow><TableCell className="text-xs">New Logistics</TableCell><TableCell className="text-xs text-right"><Badge className="bg-amber-500">Pending</Badge></TableCell></TableRow><TableRow><TableCell className="text-xs">Ad Campaign</TableCell><TableCell className="text-xs text-right"><Badge variant="destructive">Unsuccess</Badge></TableCell></TableRow></TableBody></Table>
                        </TabsContent>
                        <TabsContent value="finance" className="space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div className="p-4 bg-green-50 border rounded-xl"><p className="text-[10px] font-bold text-green-600">INCOME</p><p className="text-lg font-black text-green-700">TZS 18.2M</p></div>
                                <div className="p-4 bg-red-50 border rounded-xl"><p className="text-[10px] font-bold text-red-600">EXPENSE</p><p className="text-lg font-black text-red-700">TZS 5.4M</p></div>
                            </div>
                        </TabsContent>
                    </ScrollArea>
                </Tabs>
            </SheetContent>
        </Sheet>
    )
}
