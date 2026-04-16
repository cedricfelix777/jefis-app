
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
    Mic, 
    Square, 
    Paperclip, 
    FileText, 
    Download, 
    Check, 
    CheckCheck, 
    Plus, 
    Smile, 
    Camera, 
    Users, 
    MapPin, 
    ImageIcon, 
    BarChart3, 
    ListTodo, 
    Music, 
    X, 
    MoreVertical, 
    Lock, 
    ShieldAlert, 
    Trash2, 
    Search, 
    User, 
    BookUser, 
    Flag, 
    Ban, 
    Palette, 
    BellOff, 
    FolderOpen,
    Play,
    Pause,
    LogOut,
    Shield,
    Video,
    Clock,
    Zap,
    MessageCircle,
    Info,
    MoreHorizontal,
    Briefcase,
    ClipboardList,
    Target,
    FileSpreadsheet,
    LineChart,
    Calendar,
    AlarmClock,
    DollarSign,
    CheckCircle2,
    Star,
    Reply,
    Gamepad2,
    Hash,
    Scissors,
    Smartphone,
    ShoppingBag,
    ImagePlus,
    FileUp,
    UserCheck,
    UserMinus,
    AlertCircle,
    ShieldCheck,
    TrendingUp,
    Store,
    LayoutDashboard
} from 'lucide-react';
import { useRouter, notFound } from 'next/navigation';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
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
    SheetTrigger,
} from "@/components/ui/sheet";
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { products, type Product } from '@/lib/data';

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
    location?: { lat: number; lon: number };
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

// VIRTUAL DEMO DATA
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

    const { firestore, user: currentUser, storage } = useFirebase();
    const [messageText, setMessageText] = useState('');
    const [searchQuery, setSearchQuery] = useState('');
    const [isSearching, setIsSearching] = useState(false);
    
    const [isReportDialogOpen, setIsReportDialogOpen] = useState(false);
    const [isMembersDialogOpen, setIsMembersDialogOpen] = useState(false);
    const [isMediaDocsOpen, setIsMediaDocsOpen] = useState(false);
    const [isClearChatOpen, setIsClearChatOpen] = useState(false);
    const [isToolboxOpen, setIsToolboxOpen] = useState(false);
    const [isListingPickerOpen, setIsListingPickerOpen] = useState(false);
    const [isGalleryPickerOpen, setIsGalleryPickerOpen] = useState(false);
    const [isLeaveGroupOpen, setIsLeaveGroupOpen] = useState(false);
    
    const [replyingTo, setReplyingTo] = useState<Message | null>(null);
    
    const scrollAreaRef = useRef<HTMLDivElement>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const [isRecording, setIsRecording] = useState(false);
    const [recordingTime, setRecordingTime] = useState(0);
    const [isUploading, setIsUploading] = useState(false);
    const mediaRecorderRef = useRef<MediaRecorder | null>(null);
    const recordingIntervalRef = useRef<NodeJS.Timeout | null>(null);

    const [meetingDuration, setMeetingDuration] = useState('00:00:00');
    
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

    const userListings = useMemo(() => {
        return products.filter(p => p.seller.id === currentUser?.uid || (isDemo && p.seller.id === 'seller-1'));
    }, [currentUser?.uid, isDemo]);

    const filteredMessages = useMemo(() => {
        if (!allMessages) return [];
        if (!searchQuery.trim()) return allMessages;
        const term = searchQuery.toLowerCase();
        return allMessages.filter(msg => msg.text?.toLowerCase().includes(term));
    }, [allMessages, searchQuery]);

     useEffect(() => {
        if (scrollAreaRef.current && !isSearching) {
            scrollAreaRef.current.scrollTo({
                top: scrollAreaRef.current.scrollHeight,
                behavior: 'auto'
            });
        }
    }, [filteredMessages, isSearching]);

    useEffect(() => {
        if (convo?.mode === 'meeting' && convo.meetingStartedAt) {
            const interval = setInterval(() => {
                const start = convo.meetingStartedAt instanceof Timestamp ? convo.meetingStartedAt.toDate() : new Date(convo.meetingStartedAt);
                const diff = differenceInSeconds(new Date(), start);
                const hours = Math.floor(diff / 3600);
                const minutes = Math.floor((diff % 3600) / 60);
                const seconds = diff % 60;
                setMeetingDuration(
                    `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`
                );
            }, 1000);
            return () => clearInterval(interval);
        }
    }, [convo?.mode, convo?.meetingStartedAt]);

    const updateConversationMetadata = (lastMessageText: string) => {
        if (!currentUser || !firestore || isDemo) return;
        const conversationDocRef = doc(firestore, 'chats', conversationId);
        
        const metadata: any = {
            lastMessage: lastMessageText,
            lastMessageSender: currentUser.uid,
            lastMessageTimestamp: serverTimestamp(),
        };

        if (!convo?.isGroup && otherUserId) {
            metadata.participants = [currentUser.uid, otherUserId];
            metadata.participantDetails = {
                [currentUser.uid]: { displayName: currentUser.displayName, profilePictureUrl: currentUser.photoURL },
                [otherUserId]: { displayName: otherUser?.displayName, profilePictureUrl: otherUser?.profilePictureUrl }
            };
        }

        setDocumentNonBlocking(conversationDocRef, metadata, { merge: true });
    }

    const handleSendMessage = (e?: FormEvent<HTMLFormElement>) => {
        e?.preventDefault();
        const trimmedMessage = messageText.trim();
        if (isDemo) {
            toast({ title: "Demo Mode", description: "This is a virtual preview." });
            setMessageText('');
            return;
        }
        if (!trimmedMessage || !currentUser || !messagesCollectionRef) return;
        
        const msgData: any = {
            text: trimmedMessage,
            senderId: currentUser.uid,
            timestamp: serverTimestamp(),
            readBy: [currentUser.uid],
        };

        if (replyingTo) {
            msgData.replyToId = replyingTo.id;
        }

        addDocumentNonBlocking(messagesCollectionRef, msgData);
        
        updateConversationMetadata(trimmedMessage);
        setMessageText('');
        setReplyingTo(null);
    };

    const handlePromoteAdmin = (uid: string) => {
        if (isDemo) return toast({ title: "Demo Mode" });
        if (!isAdmin || !firestore) return;
        const chatRef = doc(firestore, 'chats', conversationId);
        updateDocumentNonBlocking(chatRef, { admins: arrayUnion(uid) });
        toast({ title: "Member Promoted", description: "This user is now a group admin." });
    };

    const handleRemoveMember = (uid: string) => {
        if (isDemo) return toast({ title: "Demo Mode" });
        if (!isAdmin || !firestore) return;
        const chatRef = doc(firestore, 'chats', conversationId);
        updateDocumentNonBlocking(chatRef, { 
            participants: arrayRemove(uid),
            admins: arrayRemove(uid)
        });
        toast({ title: "Member Removed", description: "User has been removed from the group." });
    };

    const handleLeaveGroup = () => {
        if (isDemo) {
            toast({ title: "Demo Mode" });
            router.push('/messages');
            return;
        }
        if (!currentUser || !firestore) return;
        const chatRef = doc(firestore, 'chats', conversationId);
        updateDocumentNonBlocking(chatRef, { 
            participants: arrayRemove(currentUser.uid),
            admins: arrayRemove(currentUser.uid)
        });
        toast({ title: "Left Group", description: "You are no longer a participant." });
        router.push('/messages');
    };

    const toggleMode = (mode: 'discussion' | 'meeting') => {
        if (isDemo) return toast({ title: "Demo Mode" });
        if (!isAdmin) {
            toast({ variant: 'destructive', title: 'Admin access required' });
            return;
        }
        if (!firestore || !conversationId) return;
        const chatRef = doc(firestore, 'chats', conversationId);
        const updates: any = { mode };
        if (mode === 'meeting') {
            updates.meetingStartedAt = serverTimestamp();
        } else {
            updates.meetingStartedAt = null;
        }
        updateDocumentNonBlocking(chatRef, updates);
        toast({ title: `${mode.charAt(0).toUpperCase() + mode.slice(1)} Mode Activated` });
    }

    const headerTitle = convo?.isGroup ? (convo.groupName || 'Group Chat') : (otherUser?.displayName || 'Chat');
    const headerAvatar = convo?.isGroup ? convo.groupAvatar : otherUser?.profilePictureUrl;
    const isMeeting = convo?.mode === 'meeting';

    return (
        <div className={cn(
            "container max-w-2xl mx-auto p-0 flex flex-col h-full transition-colors duration-500",
            isMeeting ? "bg-indigo-950/10" : "bg-background"
        )}>
            {convo?.isGroup && convo.groupType === 'professional' && isMeeting && (
                <div className="bg-indigo-600 text-white px-4 py-1.5 flex items-center justify-between animate-in slide-in-from-top duration-300">
                    <div className="flex items-center gap-2">
                        <div className="h-2 w-2 bg-red-500 rounded-full animate-pulse" />
                        <span className="text-[10px] font-bold uppercase tracking-widest">Live Meeting</span>
                    </div>
                    <div className="flex items-center gap-2 font-mono text-xs">
                        <Clock className="h-3 w-3" />
                        {meetingDuration}
                    </div>
                </div>
            )}

            <header className={cn(
                "flex items-center gap-4 py-4 border-b sticky top-0 z-10 px-4 transition-colors",
                isMeeting ? "bg-indigo-900 text-white border-indigo-800" : "bg-background border-border"
            )}>
                {isSearching ? (
                    <div className="flex items-center gap-2 w-full animate-in slide-in-from-top-2 duration-200">
                        <Button variant="ghost" size="icon" onClick={() => { setIsSearching(false); setSearchQuery(''); }} className={isMeeting ? "text-white hover:bg-white/10" : ""}>
                            <ArrowLeft />
                        </Button>
                        <div className="relative flex-1">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                            <Input 
                                placeholder="Search messages..." 
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className={cn(
                                    "pl-10 rounded-full border-none h-10 focus-visible:ring-1",
                                    isMeeting ? "bg-indigo-800/50 text-white placeholder:text-indigo-300" : "bg-muted/50"
                                )}
                                autoFocus
                            />
                        </div>
                    </div>
                ) : (
                    <>
                        <Button variant="ghost" size="icon" onClick={() => router.back()} className={isMeeting ? "text-white hover:bg-white/10" : ""}>
                            <ArrowLeft />
                        </Button>
                        <Avatar className="cursor-pointer" onClick={() => !convo?.isGroup && otherUserId && !isDemo && router.push(`/profile/${otherUserId}`)}>
                            <AvatarImage src={headerAvatar} />
                            <AvatarFallback className={isMeeting ? "bg-indigo-800 text-white" : ""}>
                                {convo?.isGroup ? <Shield className="h-5 w-5" /> : (headerTitle?.charAt(0) || 'U')}
                            </AvatarFallback>
                        </Avatar>
                        <div className="flex-1 cursor-pointer" onClick={() => !convo?.isGroup && otherUserId && !isDemo && router.push(`/profile/${otherUserId}`)}>
                            <div className="flex items-center gap-2">
                                <h2 className="font-semibold text-lg line-clamp-1">{headerTitle}</h2>
                                {convo?.groupType === 'professional' && <Badge variant="secondary" className={isMeeting ? "bg-white/20 text-white border-none" : "bg-primary/10 text-primary border-none"}>Pro</Badge>}
                            </div>
                            <p className={cn("text-[10px] font-medium", isMeeting ? "text-indigo-300" : "text-green-500")}>
                                {convo?.isGroup ? `${convo.participants.length} members` : 'Online'}
                            </p>
                        </div>
                        
                        <div className="flex items-center gap-1">
                            <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                    <Button variant="ghost" size="icon" className={isMeeting ? "text-white hover:bg-white/10" : "text-primary"}>
                                        <Gamepad2 className="h-5 w-5" />
                                    </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end" className="w-56">
                                    <DropdownMenuLabel>Multiplayer Invites</DropdownMenuLabel>
                                    <DropdownMenuSeparator />
                                    <DropdownMenuItem onClick={() => router.push(`/gaming/rps`)}>
                                        <Scissors className="mr-2 h-4 w-4" /> Rock Paper Scissors (2-Players)
                                    </DropdownMenuItem>
                                    <DropdownMenuItem onClick={() => router.push(`/gaming/tictactoe`)}>
                                        <Hash className="mr-2 h-4 w-4" /> X and O (Up to 2-Players)
                                    </DropdownMenuItem>
                                </DropdownMenuContent>
                            </DropdownMenu>

                            <Button variant="ghost" size="icon" onClick={() => setIsToolboxOpen(true)} className={isMeeting ? "text-white hover:bg-white/10" : "text-primary"}>
                                {convo?.groupType === 'professional' ? <Briefcase className="h-5 w-5" /> : <Info className="h-5 w-5" />}
                            </Button>

                            <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                    <Button variant="ghost" size="icon" className={isMeeting ? "text-white hover:bg-white/10" : ""}>
                                        <MoreVertical className="h-5 w-5" />
                                    </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end" className="w-64">
                                    <DropdownMenuLabel>Options</DropdownMenuLabel>
                                    
                                    {convo?.groupType === 'professional' && (
                                        <>
                                            <DropdownMenuSeparator />
                                            <DropdownMenuLabel className="text-[10px] uppercase text-muted-foreground">Admin Controls</DropdownMenuLabel>
                                            <DropdownMenuItem onClick={() => toggleMode('meeting')} disabled={!isAdmin} className={isMeeting ? "bg-indigo-50 font-bold text-indigo-600" : ""}>
                                                <Zap className="mr-2 h-4 w-4" /> Meeting Mode {isMeeting && " (Active)"}
                                            </DropdownMenuItem>
                                            <DropdownMenuItem onClick={() => toggleMode('discussion')} disabled={!isAdmin} className={!isMeeting ? "bg-primary/5 font-bold text-primary" : ""}>
                                                <MessageCircle className="mr-2 h-4 w-4" /> Discussion Mode {!isMeeting && " (Active)"}
                                            </DropdownMenuItem>
                                            <DropdownMenuSeparator />
                                        </>
                                    )}

                                    <DropdownMenuItem onClick={() => setIsSearching(true)}>
                                        <Search className="mr-2 h-4 w-4" /> Search Messages
                                    </DropdownMenuItem>
                                    
                                    {convo?.isGroup ? (
                                        <>
                                            <DropdownMenuItem onClick={() => setIsMembersDialogOpen(true)}>
                                                <Users className="mr-2 h-4 w-4" /> Manage Members
                                            </DropdownMenuItem>
                                            <DropdownMenuItem onClick={() => setIsLeaveGroupOpen(true)} className="text-destructive">
                                                <LogOut className="mr-2 h-4 w-4" /> Leave Group
                                            </DropdownMenuItem>
                                        </>
                                    ) : (
                                        <>
                                            <DropdownMenuItem onClick={() => otherUserId && !isDemo && router.push(`/profile/${otherUserId}`)}>
                                                <User className="mr-2 h-4 w-4" /> View Profile
                                            </DropdownMenuItem>
                                        </>
                                    )}
                                    
                                    <DropdownMenuSeparator />
                                    
                                    <DropdownMenuItem onClick={() => setIsMediaDocsOpen(true)}>
                                        <FolderOpen className="mr-2 h-4 w-4" /> Shared Files
                                    </DropdownMenuItem>
                                    
                                    <DropdownMenuItem onClick={() => setIsReportDialogOpen(true)}>
                                        <Flag className="mr-2 h-4 w-4" /> Report Misconduct
                                    </DropdownMenuItem>
                                </DropdownMenuContent>
                            </DropdownMenu>
                        </div>
                    </>
                )}
            </header>

            <ScrollArea className="flex-1 my-4" ref={scrollAreaRef}>
                <div className="space-y-4 px-4 pb-4">
                    {isLoading && !isDemo && <p className="text-center text-muted-foreground text-xs py-10">Loading history...</p>}
                    {filteredMessages.length === 0 && !isLoading && (
                        <div className="text-center py-20 text-muted-foreground">
                            <p className="text-sm italic">Starting a new conversation. Say hi!</p>
                        </div>
                    )}
                    {filteredMessages.map(msg => (
                        <MessageBubble 
                            key={msg.id} 
                            message={msg} 
                            isOwnMessage={msg.senderId === (currentUser?.uid || 'current')}
                            otherUser={otherUser as any}
                            conversationId={conversationId}
                            isMeeting={isMeeting}
                            onReply={setReplyingTo}
                            allMessages={allMessages || []}
                            isDemo={isDemo}
                        />
                    ))}
                </div>
            </ScrollArea>
            
            <footer className={cn(
                "py-4 sticky bottom-0 px-4 border-t transition-colors",
                isMeeting ? "bg-indigo-900 border-indigo-800" : "bg-background border-border"
            )}>
                {replyingTo && (
                    <div className="bg-muted/50 p-2 px-4 flex items-center justify-between rounded-t-xl mb-2">
                        <div className="flex items-center gap-3 min-w-0">
                            <div className="w-1 h-full bg-primary rounded-full min-h-[20px]" />
                            <div className="min-w-0">
                                <p className="text-[10px] font-bold text-primary uppercase">Replying to {replyingTo.senderId === (currentUser?.uid || 'current') ? "You" : (convo?.participantDetails?.[replyingTo.senderId]?.displayName || "User")}</p>
                                <p className="text-xs text-muted-foreground truncate">{replyingTo.text || "Media message"}</p>
                            </div>
                        </div>
                        <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => setReplyingTo(null)}>
                            <X className="h-4 w-4" />
                        </Button>
                    </div>
                )}

                <div className="flex items-center gap-1">
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className={cn("h-10 w-10 rounded-full", isMeeting ? "text-white hover:bg-white/10" : "hover:bg-primary/10")}>
                                <Plus className={cn("h-6 w-6", isMeeting ? "text-indigo-300" : "text-primary")} />
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="start" className="w-64 p-2">
                            <DropdownMenuItem onClick={() => setIsGalleryPickerOpen(true)} className="gap-3 py-3">
                                <ImagePlus className="h-5 w-5 text-purple-500" />
                                <div className="flex flex-col">
                                    <span className="font-semibold text-sm">Gallery & Files</span>
                                    <span className="text-[10px] text-muted-foreground">Photos, Videos, Documents</span>
                                </div>
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => {}} className="gap-3 py-3">
                                <MapPin className="h-5 w-5 text-green-500" />
                                <div className="flex flex-col">
                                    <span className="font-semibold text-sm">Live Location</span>
                                    <span className="text-[10px] text-muted-foreground">Share where you are</span>
                                </div>
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem onClick={() => setIsListingPickerOpen(true)} className="gap-3 py-3 bg-primary/5 hover:bg-primary/10 text-primary">
                                <ShoppingBag className="h-5 w-5" />
                                <div className="flex flex-col">
                                    <span className="font-semibold text-sm">My Marketplace Listing</span>
                                    <span className="text-[10px] opacity-70">Share a phone or service</span>
                                </div>
                            </DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenu>

                    <div className="flex-1 relative flex items-center">
                        <Button 
                            variant="ghost" 
                            size="icon" 
                            className={cn("absolute left-1 h-8 w-8 rounded-full", isMeeting ? "text-indigo-300" : "text-muted-foreground")}
                        >
                            <Smile className="h-5 w-5" />
                        </Button>
                        <Input 
                            value={messageText}
                            onChange={(e) => setMessageText(e.target.value)}
                            placeholder="Type a message..."
                            className={cn(
                                "pl-10 rounded-full border-none focus-visible:ring-1",
                                isMeeting ? "bg-indigo-800 text-white" : "bg-muted/50"
                            )}
                            onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                        />
                    </div>

                    <Button size="icon" className={cn("h-10 w-10 rounded-full", isMeeting ? "bg-white text-indigo-900" : "bg-primary")} onClick={() => handleSendMessage()}>
                        <Send className="h-5 w-5" />
                    </Button>
                </div>
            </footer>

            <ProfessionalToolbox 
                isOpen={isToolboxOpen}
                onOpenChange={setIsToolboxOpen}
                convo={convo}
                isAdmin={isAdmin}
            />

            <Dialog open={isMembersDialogOpen} onOpenChange={setIsMembersDialogOpen}>
                <DialogContent className="max-w-md">
                    <DialogHeader>
                        <DialogTitle>Group Participants</DialogTitle>
                        <DialogDescription>Manage members and admin permissions.</DialogDescription>
                    </DialogHeader>
                    <ScrollArea className="max-h-[60vh]">
                        <div className="space-y-4 pr-4">
                            {convo?.participants.map(p => (
                                <div key={p} className="flex items-center justify-between p-2 rounded-lg hover:bg-muted/50">
                                    <div className="flex items-center gap-3">
                                        <Avatar className="h-10 w-10">
                                            <AvatarFallback>{convo.participantDetails?.[p]?.displayName?.charAt(0) || 'U'}</AvatarFallback>
                                        </Avatar>
                                        <div>
                                            <div className="flex items-center gap-1.5">
                                                <span className="text-sm font-semibold">{convo.participantDetails?.[p]?.displayName || p}</span>
                                                {convo.admins?.includes(p) && <Badge variant="secondary" className="text-[8px] h-4 px-1 bg-primary/10 text-primary">Admin</Badge>}
                                            </div>
                                            <p className="text-[10px] text-muted-foreground">{p === myId ? 'You' : 'Member'}</p>
                                        </div>
                                    </div>
                                    
                                    {isAdmin && p !== myId && (
                                        <DropdownMenu>
                                            <DropdownMenuTrigger asChild>
                                                <Button variant="ghost" size="icon"><MoreHorizontal className="h-4 w-4"/></Button>
                                            </DropdownMenuTrigger>
                                            <DropdownMenuContent align="end">
                                                {!convo.admins?.includes(p) && (
                                                    <DropdownMenuItem onClick={() => handlePromoteAdmin(p)}>
                                                        <UserCheck className="mr-2 h-4 w-4" /> Promote to Admin
                                                    </DropdownMenuItem>
                                                )}
                                                <DropdownMenuItem onClick={() => handleRemoveMember(p)} className="text-destructive">
                                                    <UserMinus className="mr-2 h-4 w-4" /> Remove from Group
                                                </DropdownMenuItem>
                                            </DropdownMenuContent>
                                        </DropdownMenu>
                                    )}
                                </div>
                            ))}
                        </div>
                    </ScrollArea>
                </DialogContent>
            </Dialog>

            <Dialog open={isLeaveGroupOpen} onOpenChange={setIsLeaveGroupOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Leave "{headerTitle}"?</DialogTitle>
                        <DialogDescription>You will no longer be able to send or receive messages in this group.</DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setIsLeaveGroupOpen(false)}>Cancel</Button>
                        <Button variant="destructive" onClick={handleLeaveGroup}>Leave Group</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            <ReportDialog 
                isOpen={isReportDialogOpen} 
                onOpenChange={setIsReportDialogOpen} 
                reportedUserId={otherUserId || conversationId}
            />
        </div>
    )
}

function ProfessionalToolbox({ isOpen, onOpenChange, convo, isAdmin }: { isOpen: boolean, onOpenChange: (open: boolean) => void, convo?: ConversationData, isAdmin: boolean | null }) {
    const [certifying, setCertifying] = useState(false);
    const { toast } = useToast();
    
    if (!convo || convo.groupType !== 'professional') return null;

    const handleCertify = () => {
        setCertifying(true);
        setTimeout(() => {
            setCertifying(false);
            toast({ title: "Report Certified", description: "This performance data is now official for the group." });
        }, 1500);
    }

    return (
        <Sheet open={isOpen} onOpenChange={onOpenChange}>
            <SheetContent side="right" className="w-full sm:max-w-2xl p-0 flex flex-col">
                <SheetHeader className="p-6 border-b bg-indigo-50/50">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <ShieldCheck className="h-6 w-6 text-indigo-600" />
                            <div>
                                <SheetTitle className="text-indigo-900">Professional Hub</SheetTitle>
                                <p className="text-[10px] text-indigo-600 font-bold uppercase tracking-widest">Admin Controlled Environment</p>
                            </div>
                        </div>
                        {isAdmin && (
                            <Button size="sm" variant="outline" className="h-8 border-indigo-200 text-indigo-700" onClick={handleCertify} disabled={certifying}>
                                {certifying ? <Loader2 className="animate-spin h-3 w-3 mr-2" /> : <CheckCircle2 className="h-3 w-3 mr-2" />}
                                Certify Report
                            </Button>
                        )}
                    </div>
                </SheetHeader>

                <Tabs defaultValue="overview" className="flex-1 flex flex-col">
                    <TabsList className="w-full justify-start px-6 border-b rounded-none h-12 bg-transparent overflow-x-auto scrollbar-hide">
                        <TabsTrigger value="overview">Overview</TabsTrigger>
                        <TabsTrigger value="performance">Performance</TabsTrigger>
                        <TabsTrigger value="planning">Planning</TabsTrigger>
                        <TabsTrigger value="finance">Finance</TabsTrigger>
                    </TabsList>

                    <ScrollArea className="flex-1">
                        <div className="p-6 space-y-8">
                            <TabsContent value="overview" className="mt-0 space-y-8">
                                <section className="space-y-4">
                                    <div className="flex items-center gap-2">
                                        <Badge variant="outline" className="bg-indigo-50">Branch: North Zone</Badge>
                                        <Badge variant="outline" className="bg-green-50">Status: Leading</Badge>
                                    </div>
                                    <Card>
                                        <CardHeader className="pb-2">
                                            <CardTitle className="text-sm font-bold flex items-center gap-2">
                                                <Target className="h-4 w-4 text-indigo-600" />
                                                Company Aims
                                            </CardTitle>
                                        </CardHeader>
                                        <CardContent>
                                            <ul className="text-xs space-y-2 text-muted-foreground list-disc pl-4">
                                                <li>Scale wholesale distribution by 40% across Arusha and Moshi.</li>
                                                <li>Maintain a 98% customer satisfaction rating in tech repairs.</li>
                                                <li>Automate inventory tracking via Simu Ze2 Lifestyle Tools.</li>
                                            </ul>
                                        </CardContent>
                                    </Card>
                                    
                                    <div className="space-y-2">
                                        <h3 className="text-[10px] font-bold uppercase text-muted-foreground px-1">Market Position</h3>
                                        <Table className="border rounded-md">
                                            <TableHeader className="bg-muted/50">
                                                <TableRow>
                                                    <TableHead className="h-8 text-[10px]">Segment</TableHead>
                                                    <TableHead className="h-8 text-[10px]">Position</TableHead>
                                                    <TableHead className="h-8 text-[10px] text-right">Trend</TableHead>
                                                </TableRow>
                                            </TableHeader>
                                            <TableBody>
                                                <TableRow>
                                                    <TableCell className="py-2 text-xs">Retail Phones</TableCell>
                                                    <TableCell className="py-2 text-xs">#1 Arusha</TableCell>
                                                    <TableCell className="py-2 text-xs text-right text-green-500 font-bold">+12%</TableCell>
                                                </TableRow>
                                                <TableRow>
                                                    <TableCell className="py-2 text-xs">Wholesale Laptops</TableCell>
                                                    <TableCell className="py-2 text-xs">#3 Regional</TableCell>
                                                    <TableCell className="py-2 text-xs text-right text-amber-500 font-bold">Stable</TableCell>
                                                </TableRow>
                                            </TableBody>
                                        </Table>
                                    </div>
                                </section>
                            </TabsContent>

                            <TabsContent value="performance" className="mt-0 space-y-8">
                                <section className="space-y-4">
                                    <div className="space-y-2">
                                        <h3 className="text-[10px] font-bold uppercase text-indigo-600 px-1">Market Reach Breakdown</h3>
                                        <div className="grid grid-cols-2 gap-4">
                                            <Card className="p-3">
                                                <p className="text-[10px] text-muted-foreground uppercase">Dar Es Salaam</p>
                                                <p className="text-lg font-black">68%</p>
                                                <Progress value={68} className="h-1 mt-2" />
                                            </Card>
                                            <Card className="p-3">
                                                <p className="text-[10px] text-muted-foreground uppercase">Mwanza Hub</p>
                                                <p className="text-lg font-black">34%</p>
                                                <Progress value={34} className="h-1 mt-2" />
                                            </Card>
                                        </div>
                                    </div>

                                    <div className="space-y-2">
                                        <h3 className="text-[10px] font-bold uppercase text-muted-foreground px-1">Inventory Turnover Analysis</h3>
                                        <Table className="border">
                                            <TableBody>
                                                <TableRow>
                                                    <TableCell className="py-2"><Badge className="bg-green-500">Fast</Badge></TableCell>
                                                    <TableCell className="py-2 text-xs font-semibold">Smartphones</TableCell>
                                                    <TableCell className="py-2 text-right text-xs">4.2x / Month</TableCell>
                                                </TableRow>
                                                <TableRow>
                                                    <TableCell className="py-2"><Badge className="bg-amber-500">Avg</Badge></TableCell>
                                                    <TableCell className="py-2 text-xs font-semibold">Accessories</TableCell>
                                                    <TableCell className="py-2 text-right text-xs">1.8x / Month</TableCell>
                                                </TableRow>
                                                <TableRow>
                                                    <TableCell className="py-2"><Badge className="bg-red-500">Slow</Badge></TableCell>
                                                    <TableCell className="py-2 text-xs font-semibold">High-End PCs</TableCell>
                                                    <TableCell className="py-2 text-right text-xs">0.4x / Month</TableCell>
                                                </TableRow>
                                            </TableBody>
                                        </Table>
                                    </div>
                                </section>
                            </TabsContent>

                            <TabsContent value="planning" className="mt-0">
                                <div className="space-y-4">
                                    <h3 className="text-[10px] font-bold uppercase text-indigo-600 px-1">Active Roadmap Tracker</h3>
                                    <Table className="border">
                                        <TableHeader className="bg-muted/30">
                                            <TableRow>
                                                <TableHead className="text-[10px]">Objective</TableHead>
                                                <TableHead className="text-[10px]">Status</TableHead>
                                                <TableHead className="text-[10px] text-right">Progress</TableHead>
                                            </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                            <TableRow className="bg-green-50/20">
                                                <TableCell className="py-3">
                                                    <p className="text-xs font-bold">New Branch Opening</p>
                                                    <p className="text-[9px] text-muted-foreground">Location secured in Posta</p>
                                                </TableCell>
                                                <TableCell className="py-3"><Badge className="bg-green-600 text-[8px] h-4">Succeeded</Badge></TableCell>
                                                <TableCell className="py-3 text-right text-xs font-mono">100%</TableCell>
                                            </TableRow>
                                            <TableRow>
                                                <TableCell className="py-3">
                                                    <p className="text-xs font-bold">Q3 Inventory Audit</p>
                                                    <p className="text-[9px] text-muted-foreground">Pending verification</p>
                                                </TableCell>
                                                <TableCell className="py-3"><Badge className="bg-amber-500 text-[8px] h-4">Pending</Badge></TableCell>
                                                <TableCell className="py-3 text-right text-xs font-mono">45%</TableCell>
                                            </TableRow>
                                            <TableRow className="bg-red-50/20">
                                                <TableCell className="py-3">
                                                    <p className="text-xs font-bold">App Ad Campaign</p>
                                                    <p className="text-[9px] text-muted-foreground">Budget constraints</p>
                                                </TableCell>
                                                <TableCell className="py-3"><Badge className="bg-red-600 text-[8px] h-4">Unsuccess</Badge></TableCell>
                                                <TableCell className="py-3 text-right text-xs font-mono">12%</TableCell>
                                            </TableRow>
                                        </TableBody>
                                    </Table>
                                </div>
                            </TabsContent>

                            <TabsContent value="finance" className="mt-0 space-y-6">
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="p-4 bg-green-50 border border-green-100 rounded-xl">
                                        <p className="text-[10px] text-green-600 font-bold uppercase">Income Streams</p>
                                        <p className="text-lg font-black text-green-700">TZS 12.4M</p>
                                        <div className="mt-4 space-y-2 border-t border-green-200 pt-2">
                                            <div className="flex justify-between text-[9px] text-green-800"><span>Retail Sales</span><span>8.2M</span></div>
                                            <div className="flex justify-between text-[9px] text-green-800"><span>B2B Contract</span><span>3.5M</span></div>
                                            <div className="flex justify-between text-[9px] text-green-800"><span>Consulting</span><span>0.7M</span></div>
                                        </div>
                                    </div>
                                    <div className="p-4 bg-red-50 border border-red-100 rounded-xl">
                                        <p className="text-[10px] text-red-600 font-bold uppercase">Expense Core</p>
                                        <p className="text-lg font-black text-red-700">TZS 4.2M</p>
                                         <div className="mt-4 space-y-2 border-t border-red-200 pt-2">
                                            <div className="flex justify-between text-[9px] text-red-800"><span>Salaries</span><span>2.1M</span></div>
                                            <div className="flex justify-between text-[9px] text-red-800"><span>Logistic</span><span>1.5M</span></div>
                                            <div className="flex justify-between text-[9px] text-red-800"><span>Utilities</span><span>0.6M</span></div>
                                        </div>
                                    </div>
                                </div>
                                <p className="text-[10px] text-center italic text-muted-foreground">Admin Certification required for further breakdown edits.</p>
                            </TabsContent>
                        </div>
                    </ScrollArea>
                </Tabs>
            </SheetContent>
        </Sheet>
    );
}

function MessageBubble({ message, isOwnMessage, otherUser, conversationId, isMeeting, onReply, allMessages, isDemo }: { 
    message: Message, 
    isOwnMessage: boolean, 
    otherUser: UserProfile | null, 
    conversationId: string, 
    isMeeting: boolean, 
    onReply: (msg: Message) => void,
    allMessages: Message[],
    isDemo?: boolean
}) {
    const messageRef = useRef<HTMLDivElement>(null);
    const touchStart = useRef<number | null>(null);
    const [swipeOffset, setSwipeOffset] = useState(0);

    const handleTouchStart = (e: TouchEvent) => {
        touchStart.current = e.targetTouches[0].clientX;
    };

    const handleTouchMove = (e: TouchEvent) => {
        if (touchStart.current === null) return;
        const currentX = e.targetTouches[0].clientX;
        const diff = currentX - touchStart.current;
        if (diff > 0) {
            setSwipeOffset(Math.min(diff, 100));
        }
    };

    const handleTouchEnd = () => {
        if (swipeOffset >= 60) {
            if (window.navigator.vibrate) window.navigator.vibrate(10);
            onReply(message);
        }
        setSwipeOffset(0);
        touchStart.current = null;
    };

    const sentAt = message.timestamp?.toDate ? format(message.timestamp.toDate(), 'p') : '';

    return (
        <div 
            ref={messageRef} 
            className={cn("flex items-end gap-2 relative", isOwnMessage ? 'justify-end' : '')}
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
            style={{ transform: `translateX(${swipeOffset}px)`, transition: touchStart.current ? 'none' : 'transform 0.3s' }}
        >
            {swipeOffset > 30 && (
                <div className="absolute -left-8 top-1/2 -translate-y-1/2 opacity-50">
                    <Reply className={cn("h-5 w-5", swipeOffset >= 60 ? "text-primary opacity-100" : "text-muted-foreground")} />
                </div>
            )}

            {!isOwnMessage && (
                <Avatar className="h-8 w-8">
                    <AvatarImage src={otherUser?.profilePictureUrl} />
                    <AvatarFallback className={isMeeting ? "bg-indigo-800 text-white" : ""}>
                        {otherUser?.displayName?.charAt(0) || 'U'}
                    </AvatarFallback>
                </Avatar>
            )}
            <div className="max-w-[80%]">
                <div className={cn(
                    "rounded-2xl p-3 text-sm shadow-sm", 
                    isOwnMessage 
                        ? (isMeeting ? 'bg-white text-indigo-900 rounded-br-none' : 'bg-primary text-primary-foreground rounded-br-none') 
                        : (isMeeting ? 'bg-indigo-800 text-white rounded-bl-none' : 'bg-muted rounded-bl-none')
                )}>
                    {message.mediaUrl && (
                        <div className="mb-2">
                            <Image src={message.mediaUrl} alt="Media" width={300} height={200} className="rounded-xl object-cover" />
                        </div>
                    )}
                    {message.listingId && (
                         <div className="mb-2 p-2 bg-background/50 rounded-xl border border-white/20">
                            <div className="flex items-center gap-3">
                                <div className="h-12 w-12 bg-muted rounded-lg flex items-center justify-center">
                                    <ShoppingBag className="h-5 w-5 text-primary" />
                                </div>
                                <div>
                                    <p className="text-[10px] font-black uppercase opacity-60">Listing Recommendation</p>
                                    <p className="font-bold text-xs">Shared marketplace item</p>
                                </div>
                            </div>
                        </div>
                    )}
                    {message.text && <p className="whitespace-pre-wrap">{message.text}</p>}
                </div>
                 <div className={cn("text-[10px] mt-1 flex items-center gap-1", isOwnMessage ? 'justify-end' : '', isMeeting ? 'text-indigo-300' : 'text-muted-foreground')}>
                    <span>{sentAt}</span>
                    {isOwnMessage && <CheckCheck className="h-3 w-3 text-blue-500" />}
                 </div>
            </div>
        </div>
    );
}
