
'use client';

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useCollection, useDoc, useFirebase, useMemoFirebase } from '@/firebase';
import { addDocumentNonBlocking, setDocumentNonBlocking, updateDocumentNonBlocking } from '@/firebase/non-blocking-updates';
import { cn } from '@/lib/utils';
import { collection, doc, orderBy, query, serverTimestamp, arrayUnion, Timestamp } from 'firebase/firestore';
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
    Image as ImageIcon, 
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
    Reply
} from 'lucide-react';
import { useParams, useRouter, notFound } from 'next/navigation';
import { useEffect, useRef, useState, type FormEvent, useMemo, type TouchEvent } from 'react';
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
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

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
        adminId: 'demo_admin',
        mode: 'meeting',
        meetingStartedAt: new Date(Date.now() - 1200000)
    },
    'demo_community': {
        id: 'demo_community',
        isGroup: true,
        groupName: 'Sauti za Busara Fans',
        groupType: 'socializing',
        participants: ['current', 'user1', 'user2'],
        participantDetails: {
            'current': { displayName: 'You' }
        }
    }
};

const DEMO_MESSAGES: Record<string, Message[]> = {
    'demo_private': [
        { id: 'm1', text: 'Hello! I saw your listing for the Pixel 8.', senderId: 'current', timestamp: { toDate: () => new Date(Date.now() - 3600000) }, readBy: ['demo_jane'] },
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

export default function ConversationPage() {
    const params = useParams();
    const conversationId = params.conversationId as string;
    const router = useRouter();
    const { toast } = useToast();

    const { firestore, user: currentUser, storage } = useFirebase();
    const [messageText, setMessageText] = useState('');
    const [searchQuery, setSearchQuery] = useState('');
    const [isSearching, setIsSearching] = useState(false);
    
    const [isReportDialogOpen, setIsReportDialogOpen] = useState(false);
    const [isMembersDialogOpen, setIsMembersDialogOpen] = useState(false);
    const [isLeaveGroupOpen, setIsLeaveGroupOpen] = useState(false);
    const [isMediaDocsOpen, setIsMediaDocsOpen] = useState(false);
    const [isClearChatOpen, setIsClearChatOpen] = useState(false);
    const [isToolboxOpen, setIsToolboxOpen] = useState(false);
    
    const [replyingTo, setReplyingTo] = useState<Message | null>(null);
    
    const scrollAreaRef = useRef<HTMLDivElement>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const [isRecording, setIsRecording] = useState(false);
    const [recordingTime, setRecordingTime] = useState(0);
    const [isUploading, setIsUploading] = useState(false);
    const mediaRecorderRef = useRef<MediaRecorder | null>(null);
    const recordingIntervalRef = useRef<NodeJS.Timeout | null>(null);

    const [meetingDuration, setMeetingDuration] = useState('00:00:00');
    
    const isDemo = conversationId.startsWith('demo_');

    const convoDocRef = useMemoFirebase(() => {
        if (!firestore || !conversationId || isDemo) return null;
        return doc(firestore, 'chats', conversationId);
    }, [firestore, conversationId, isDemo]);

    const { data: realConvo } = useDoc<ConversationData>(convoDocRef);
    const convo = isDemo ? DEMO_CONVOS[conversationId] : realConvo;

    const isAdmin = useMemo(() => {
        return (currentUser && convo?.adminId === currentUser.uid) || (isDemo && conversationId === 'demo_tech_group');
    }, [currentUser, convo?.adminId, isDemo, conversationId]);

    const otherUserId = useMemo(() => {
        if (!currentUser || convo?.isGroup) return null;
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
            toast({ title: "Demo Mode", description: "Messages cannot be sent in virtual previews." });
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
        sendNotification(trimmedMessage);
        setMessageText('');
        setReplyingTo(null);
    };

    const sendNotification = (messageContent: string) => {
        if (convo?.isGroup || isDemo) return; 
        if (!otherUserId || !currentUser?.displayName) return;
        fetch('/api/send-notification', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                receiverId: otherUserId,
                title: `New message from ${currentUser.displayName}`,
                body: messageContent,
                data: {
                    conversationId: conversationId,
                    type: 'chat'
                }
            }),
        }).catch(err => console.error("Notification trigger failed:", err));
    }

     const startRecording = async () => {
        if (isDemo) return toast({ title: "Demo Mode" });
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            mediaRecorderRef.current = new MediaRecorder(stream);
            const audioChunks: Blob[] = [];

            mediaRecorderRef.current.ondataavailable = event => audioChunks.push(event.data);

            mediaRecorderRef.current.onstop = async () => {
                const audioBlob = new Blob(audioChunks, { type: 'audio/webm' });
                const audioFile = new File([audioBlob], "voice-note.webm", { type: "audio/webm" });
                await sendMediaMessage(audioFile);
                stream.getTracks().forEach(track => track.stop());
            };

            mediaRecorderRef.current.start();
            setIsRecording(true);
            setRecordingTime(0);
            recordingIntervalRef.current = setInterval(() => setRecordingTime(prev => prev + 1), 1000);
        } catch (err) {
            toast({
                variant: 'destructive',
                title: 'Microphone access denied',
                description: 'Please enable microphone permissions in your browser settings.',
            });
        }
    };

    const stopRecording = () => {
        if (mediaRecorderRef.current && isRecording) {
            mediaRecorderRef.current.stop();
            setIsRecording(false);
            if(recordingIntervalRef.current) clearInterval(recordingIntervalRef.current);
        }
    };

    const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
        if (isDemo) return toast({ title: "Demo Mode" });
        const file = event.target.files?.[0];
        if (file) {
            sendMediaMessage(file);
        }
    };

    const sendMediaMessage = async (file: File) => {
        if (!currentUser || !storage || !messagesCollectionRef || isDemo) return;
        
        setIsUploading(true);
        const lastMessageText = file.type.startsWith('image/') ? '📷 Image' : file.type.startsWith('video/') ? '📹 Video' : file.type.startsWith('audio/') ? '🎤 Voice Message' : '📎 Attachment';

        try {
            const storageRef = ref(storage, `chat-media/${conversationId}/${Date.now()}-${file.name}`);
            const uploadResult = await uploadBytes(storageRef, file);
            const downloadUrl = await getDownloadURL(uploadResult.ref);

            addDocumentNonBlocking(messagesCollectionRef, {
                senderId: currentUser.uid,
                timestamp: serverTimestamp(),
                mediaUrl: downloadUrl,
                mediaType: file.type,
                mediaMetadata: { name: file.name, size: file.size },
                readBy: [currentUser.uid],
            });
            
            updateConversationMetadata(lastMessageText);
            sendNotification(lastMessageText);

        } catch (error) {
            console.error("Error uploading media:", error);
            toast({ variant: 'destructive', title: 'Upload Failed', description: 'Could not send the file.' });
        } finally {
            setIsUploading(false);
        }
    };

    const handleShareLocation = () => {
        if (isDemo) return toast({ title: "Demo Mode" });
        if (!navigator.geolocation) {
            toast({ variant: 'destructive', title: 'Location not supported' });
            return;
        }
        navigator.geolocation.getCurrentPosition((pos) => {
            if (!currentUser || !messagesCollectionRef) return;
            const text = `📍 My Location: https://www.google.com/maps?q=${pos.coords.latitude},${pos.coords.longitude}`;
            addDocumentNonBlocking(messagesCollectionRef, {
                text,
                senderId: currentUser.uid,
                timestamp: serverTimestamp(),
                location: { lat: pos.coords.latitude, lon: pos.coords.longitude },
                readBy: [currentUser.uid],
            });
            updateConversationMetadata('📍 Location Shared');
            toast({ title: 'Location shared!' });
        });
    };

    const handleFeatureAction = (feature: string) => {
        toast({ title: `${feature}`, description: "Action recorded." });
    };

    const toggleMode = (mode: 'discussion' | 'meeting') => {
        if (isDemo) return toast({ title: "Demo Mode" });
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

    if (!currentUser) {
        router.push('/login');
        return null;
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
                            {convo?.groupType === 'professional' && (
                                <Button variant="ghost" size="icon" onClick={() => setIsToolboxOpen(true)} className={isMeeting ? "text-white hover:bg-white/10" : "text-primary"}>
                                    <Briefcase className="h-5 w-5" />
                                </Button>
                            )}
                            <Button variant="ghost" size="icon" onClick={() => setIsSearching(true)} className={isMeeting ? "text-white hover:bg-white/10" : ""}>
                                <Search className="h-5 w-5" />
                            </Button>
                            <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                    <Button variant="ghost" size="icon" className={isMeeting ? "text-white hover:bg-white/10" : ""}>
                                        <MoreVertical className="h-5 w-5" />
                                    </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end" className="w-64">
                                    <DropdownMenuLabel>Conversation</DropdownMenuLabel>
                                    
                                    {convo?.groupType === 'professional' && (
                                        <>
                                            <DropdownMenuSeparator />
                                            <DropdownMenuLabel className="text-[10px] uppercase text-muted-foreground">Professional Modes</DropdownMenuLabel>
                                            <DropdownMenuItem onClick={() => toggleMode('meeting')} className={isMeeting ? "bg-indigo-50 font-bold text-indigo-600" : ""}>
                                                <Zap className="mr-2 h-4 w-4" /> Meeting Mode {isMeeting && " (Active)"}
                                            </DropdownMenuItem>
                                            <DropdownMenuItem onClick={() => toggleMode('discussion')} className={!isMeeting ? "bg-primary/5 font-bold text-primary" : ""}>
                                                <MessageCircle className="mr-2 h-4 w-4" /> Discussion Mode {!isMeeting && " (Active)"}
                                            </DropdownMenuItem>
                                            <DropdownMenuSeparator />
                                        </>
                                    )}

                                    <DropdownMenuItem onClick={() => setIsSearching(true)}>
                                        <Search className="mr-2 h-4 w-4" /> Search Messages
                                    </DropdownMenuItem>
                                    
                                    {convo?.isGroup ? (
                                        <DropdownMenuItem onClick={() => setIsMembersDialogOpen(true)}>
                                            <Users className="mr-2 h-4 w-4" /> View Group Members
                                        </DropdownMenuItem>
                                    ) : (
                                        <>
                                            <DropdownMenuItem onClick={() => handleFeatureAction('Contact Details')}>
                                                <BookUser className="mr-2 h-4 w-4" /> Contact Details
                                            </DropdownMenuItem>
                                            <DropdownMenuItem onClick={() => otherUserId && !isDemo && router.push(`/profile/${otherUserId}`)}>
                                                <User className="mr-2 h-4 w-4" /> View Profile
                                            </DropdownMenuItem>
                                        </>
                                    )}
                                    
                                    <DropdownMenuSeparator />
                                    
                                    <DropdownMenuItem onClick={() => handleFeatureAction('Themes')}>
                                        <Palette className="mr-2 h-4 w-4" /> Chat Themes
                                    </DropdownMenuItem>
                                    <DropdownMenuItem onClick={() => setIsMediaDocsOpen(true)}>
                                        <FolderOpen className="mr-2 h-4 w-4" /> Medias & Documents
                                    </DropdownMenuItem>
                                    <DropdownMenuItem onClick={() => handleFeatureAction('Muted')}>
                                        <BellOff className="mr-2 h-4 w-4" /> Mute Notifications
                                    </DropdownMenuItem>
                                    
                                    <DropdownMenuSeparator />
                                    
                                    <DropdownMenuItem onClick={() => setIsReportDialogOpen(true)}>
                                        <Flag className="mr-2 h-4 w-4" /> Report Misconduct
                                    </DropdownMenuItem>
                                    
                                    {convo?.isGroup ? (
                                        <DropdownMenuItem onClick={() => setIsLeaveGroupOpen(true)} className="text-destructive">
                                            <LogOut className="mr-2 h-4 w-4" /> Leave/Exit Group
                                        </DropdownMenuItem>
                                    ) : (
                                        <DropdownMenuItem onClick={() => handleFeatureAction('Blocked')} className="text-destructive">
                                            <Ban className="mr-2 h-4 w-4" /> Block User
                                        </DropdownMenuItem>
                                    )}
                                    
                                    <DropdownMenuItem onClick={() => setIsClearChatOpen(true)} className="text-destructive">
                                        <Trash2 className="mr-2 h-4 w-4" /> Clear Chat
                                    </DropdownMenuItem>
                                </DropdownMenuContent>
                            </DropdownMenu>
                        </div>
                    </>
                )}
            </header>

            <ScrollArea className="flex-1 my-4" ref={scrollAreaRef}>
                <div className="space-y-4 px-4 pb-4">
                    {isLoading && !isDemo && <p className="text-center text-muted-foreground text-xs py-10">Loading conversation history...</p>}
                    {filteredMessages.length === 0 && !isLoading && (
                        <div className="text-center py-20 text-muted-foreground">
                            {searchQuery ? (
                                <p className="text-sm">No messages match "{searchQuery}"</p>
                            ) : (
                                <p className="text-sm italic">Starting a new conversation. Say hi!</p>
                            )}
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
                    <div className="bg-muted/50 p-2 px-4 flex items-center justify-between rounded-t-xl mb-2 animate-in slide-in-from-bottom-2">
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

                {isRecording ? (
                     <div className="flex items-center gap-2">
                        <Button variant="destructive" size="icon" onClick={stopRecording}>
                            <Square />
                        </Button>
                        <div className={cn("flex-1 rounded-full h-10 flex items-center px-4", isMeeting ? "bg-indigo-800" : "bg-muted")}>
                            <div className="w-2 h-2 bg-destructive rounded-full animate-pulse mr-2"></div>
                            <p className={cn("text-sm font-mono", isMeeting ? "text-indigo-200" : "text-muted-foreground")}>
                                {new Date(recordingTime * 1000).toISOString().substr(14, 5)}
                            </p>
                        </div>
                    </div>
                ) : (
                    <div className="flex flex-col gap-2">
                        <div className="flex items-center gap-1">
                            <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                    <Button variant="ghost" size="icon" className={cn("h-10 w-10 rounded-full", isMeeting ? "text-white hover:bg-white/10" : "hover:bg-primary/10")}>
                                        <Plus className={cn("h-6 w-6", isMeeting ? "text-indigo-300" : "text-primary")} />
                                    </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="start" className="w-56 p-2 rounded-xl">
                                    <DropdownMenuItem onClick={() => handleFeatureAction('Contacts')} className="gap-3 py-2">
                                        <Users className="h-5 w-5 text-blue-500" /> Contacts
                                    </DropdownMenuItem>
                                    <DropdownMenuItem onClick={handleShareLocation} className="gap-3 py-2">
                                        <MapPin className="h-5 w-5 text-green-500" /> Location
                                    </DropdownMenuItem>
                                    <DropdownMenuItem onClick={() => fileInputRef.current?.click()} className="gap-3 py-2">
                                        <ImageIcon className="h-5 w-5 text-purple-500" /> Gallery
                                    </DropdownMenuItem>
                                    <DropdownMenuItem onClick={() => handleFeatureAction('Charts')} className="gap-3 py-2">
                                        <BarChart3 className="h-5 w-5 text-orange-500" /> Charts
                                    </DropdownMenuItem>
                                    <DropdownMenuItem onClick={() => handleFeatureAction('Poll')} className="gap-3 py-2">
                                        <ListTodo className="h-5 w-5 text-pink-500" /> Poll
                                    </DropdownMenuItem>
                                    <DropdownMenuItem onClick={() => fileInputRef.current?.click()} className="gap-3 py-2">
                                        <FileText className="h-5 w-5 text-gray-500" /> Documents
                                    </DropdownMenuItem>
                                    <DropdownMenuItem onClick={() => fileInputRef.current?.click()} className="gap-3 py-2">
                                        <Music className="h-5 w-5 text-red-500" /> Audio/Music
                                    </DropdownMenuItem>
                                </DropdownMenuContent>
                            </DropdownMenu>

                            <Button variant="ghost" size="icon" className={cn("h-10 w-10 rounded-full", isMeeting ? "text-indigo-300 hover:bg-white/10" : "text-muted-foreground")} onClick={() => fileInputRef.current?.click()}>
                                <Camera className="h-6 w-6" />
                            </Button>

                            <div className="flex-1 relative flex items-center">
                                <Input 
                                    value={messageText}
                                    onChange={(e) => setMessageText(e.target.value)}
                                    placeholder={isMeeting ? "Share meeting notes..." : "Type a message..."}
                                    autoComplete="off"
                                    className={cn(
                                        "pr-10 rounded-full border-none focus-visible:ring-1",
                                        isMeeting ? "bg-indigo-800 text-white placeholder:text-indigo-400" : "bg-muted/50"
                                    )}
                                    onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                                />
                                <Button variant="ghost" size="icon" className={cn("absolute right-1 h-8 w-8 rounded-full", isMeeting ? "text-indigo-300" : "text-muted-foreground")} onClick={() => handleFeatureAction('Emojis')}>
                                    <Smile className="h-5 w-5" />
                                </Button>
                            </div>

                            {messageText.trim() ? (
                                <Button size="icon" className={cn("h-10 w-10 rounded-full shadow-md", isMeeting ? "bg-white text-indigo-900 hover:bg-indigo-50" : "bg-primary text-primary-foreground")} onClick={() => handleSendMessage()}>
                                    <Send className="h-5 w-5" />
                                </Button>
                            ) : (
                                <div className="flex items-center gap-1">
                                    <Button size="icon" variant="ghost" className={cn("h-10 w-10 rounded-full", isMeeting ? "text-indigo-300" : "text-primary")} onClick={startRecording}>
                                        <Mic className="h-6 w-6" />
                                    </Button>
                                </div>
                            )}
                        </div>
                        <input type="file" ref={fileInputRef} className="hidden" onChange={handleFileSelect} multiple />
                    </div>
                )}
            </footer>

            <ProfessionalToolbox 
                isOpen={isToolboxOpen}
                onOpenChange={setIsToolboxOpen}
                convo={convo}
                isAdmin={isAdmin}
            />

            {(otherUserId || convo?.isGroup) && (
                <ReportDialog 
                    isOpen={isReportDialogOpen} 
                    onOpenChange={setIsReportDialogOpen} 
                    reportedUserId={otherUserId || conversationId}
                    reportedContentType={convo?.isGroup ? 'post' : 'profile'}
                />
            )}

            <GroupMembersDialog 
                isOpen={isMembersDialogOpen}
                onOpenChange={setIsMembersDialogOpen}
                convo={convo}
            />

            <LeaveGroupDialog 
                isOpen={isLeaveGroupOpen}
                onOpenChange={setIsLeaveGroupOpen}
                groupName={convo?.groupName}
            />

            <MediaDocsSheet 
                isOpen={isMediaDocsOpen}
                onOpenChange={setIsMediaDocsOpen}
                messages={allMessages || []}
            />

            <Dialog open={isClearChatOpen} onOpenChange={setIsClearChatOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Clear Chat History?</DialogTitle>
                        <DialogDescription>This will permanently remove all messages in this conversation for you. This action cannot be undone.</DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setIsClearChatOpen(false)}>Cancel</Button>
                        <Button variant="destructive" onClick={() => { setIsClearChatOpen(false); toast({ title: "Chat Cleared" }); }}>Clear History</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    )
}

function ProfessionalToolbox({ isOpen, onOpenChange, convo, isAdmin }: { isOpen: boolean, onOpenChange: (open: boolean) => void, convo?: ConversationData, isAdmin: boolean | null }) {
    if (!convo || convo.groupType !== 'professional') return null;

    return (
        <Sheet open={isOpen} onOpenChange={onOpenChange}>
            <SheetContent side="right" className="w-full sm:max-w-2xl p-0 flex flex-col bg-slate-50 dark:bg-slate-950">
                <SheetHeader className="p-6 border-b bg-white dark:bg-slate-900 shadow-sm">
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-primary/10 rounded-lg">
                            <Briefcase className="h-6 w-6 text-primary" />
                        </div>
                        <div>
                            <SheetTitle className="text-xl font-bold">Professional Toolbox</SheetTitle>
                            <p className="text-xs text-muted-foreground">{convo.groupName} Management</p>
                        </div>
                    </div>
                </SheetHeader>

                <Tabs defaultValue="overview" className="flex-1 flex flex-col overflow-hidden">
                    <div className="px-6 border-b bg-white dark:bg-slate-900">
                        <TabsList className="w-full justify-start overflow-x-auto h-12 bg-transparent gap-4">
                            <TabsTrigger value="overview" className="data-[state=active]:bg-primary/10 data-[state=active]:text-primary border-b-2 border-transparent data-[state=active]:border-primary rounded-none h-12">Overview</TabsTrigger>
                            <TabsTrigger value="planning" className="data-[state=active]:bg-primary/10 data-[state=active]:text-primary border-b-2 border-transparent data-[state=active]:border-primary rounded-none h-12">Planning</TabsTrigger>
                            <TabsTrigger value="meetings" className="data-[state=active]:bg-primary/10 data-[state=active]:text-primary border-b-2 border-transparent data-[state=active]:border-primary rounded-none h-12">Meetings</TabsTrigger>
                            <TabsTrigger value="finance" className="data-[state=active]:bg-primary/10 data-[state=active]:text-primary border-b-2 border-transparent data-[state=active]:border-primary rounded-none h-12">Finance</TabsTrigger>
                        </TabsList>
                    </div>

                    <ScrollArea className="flex-1">
                        <div className="p-6 space-y-8">
                            <TabsContent value="overview" className="space-y-6 mt-0">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <Card>
                                        <CardHeader className="pb-2">
                                            <CardTitle className="text-sm font-medium flex items-center gap-2">
                                                <Target className="h-4 w-4 text-primary" />
                                                Main Objective
                                            </CardTitle>
                                        </CardHeader>
                                        <CardContent>
                                            <p className="text-sm leading-relaxed">Establish a leading tech retail presence in the Arusha region by Q4 2025.</p>
                                            {isAdmin && <Button variant="link" className="p-0 h-auto text-xs mt-2 text-primary hover:text-primary/80">Edit Objective</Button>}
                                        </CardContent>
                                    </Card>
                                    <Card>
                                        <CardHeader className="pb-2">
                                            <CardTitle className="text-sm font-medium flex items-center gap-2">
                                                <ClipboardList className="h-4 w-4 text-primary" />
                                                Next Milestone
                                            </CardTitle>
                                        </CardHeader>
                                        <CardContent>
                                            <p className="text-sm font-bold">Wholesale Logistics Audit</p>
                                            <div className="flex items-center gap-2 mt-2">
                                                <Progress value={65} className="h-1.5" />
                                                <span className="text-[10px] text-muted-foreground">65%</span>
                                            </div>
                                        </CardContent>
                                    </Card>
                                </div>

                                <section>
                                    <h3 className="text-sm font-bold uppercase tracking-wider text-muted-foreground mb-4 flex items-center gap-2">
                                        <LineChart className="h-4 w-4" /> Performance Metrics
                                    </h3>
                                    <div className="space-y-4">
                                        {[
                                            { label: 'Market Reach', value: 78, color: 'bg-blue-500' },
                                            { label: 'Inventory Turnover', value: 42, color: 'bg-green-500' },
                                            { label: 'Customer Acquisition', value: 91, color: 'bg-primary' }
                                        ].map((stat, i) => (
                                            <div key={i} className="space-y-1.5">
                                                <div className="flex justify-between text-xs">
                                                    <span>{stat.label}</span>
                                                    <span className="font-bold">{stat.value}%</span>
                                                </div>
                                                <Progress value={stat.value} className="h-1" />
                                            </div>
                                        ))}
                                    </div>
                                </section>
                            </TabsContent>

                            <TabsContent value="planning" className="space-y-6 mt-0">
                                <section>
                                    <div className="flex items-center justify-between mb-4">
                                        <h3 className="text-sm font-bold flex items-center gap-2">
                                            <Calendar className="h-4 w-4 text-primary" /> Schedules & Timetable
                                        </h3>
                                        {isAdmin && <Button size="sm" variant="outline" className="h-7 text-xs">Add Task</Button>}
                                    </div>
                                    <div className="space-y-3">
                                        {[
                                            { time: '09:00 AM', event: 'Daily Sync', status: 'done' },
                                            { time: '11:30 AM', event: 'Vendor Negotiation', status: 'pending' },
                                            { time: '03:00 PM', event: 'Strategic Review', status: 'pending' },
                                        ].map((item, i) => (
                                            <div key={i} className="flex items-center gap-4 p-3 rounded-lg border bg-white dark:bg-slate-900 shadow-sm">
                                                <div className="text-[10px] font-mono text-muted-foreground w-16">{item.time}</div>
                                                <div className="flex-1 text-sm font-medium">{item.event}</div>
                                                {item.status === 'done' ? <CheckCircle2 className="h-4 w-4 text-green-500" /> : <Clock className="h-4 w-4 text-amber-500" />}
                                            </div>
                                        ))}
                                    </div>
                                </section>

                                <section>
                                    <h3 className="text-sm font-bold mb-4 flex items-center gap-2">
                                        <Target className="h-4 w-4 text-primary" /> Core Strategies
                                    </h3>
                                    <ul className="space-y-2 text-sm">
                                        <li className="flex gap-2">
                                            <div className="h-5 w-5 rounded-full bg-primary/10 text-primary text-[10px] flex items-center justify-center shrink-0 mt-0.5 font-bold">1</div>
                                            <span>Implement multi-channel sales pipeline via Simu Ze2.</span>
                                        </li>
                                        <li className="flex gap-2">
                                            <div className="h-5 w-5 rounded-full bg-primary/10 text-primary text-[10px] flex items-center justify-center shrink-0 mt-0.5 font-bold">2</div>
                                            <span>Onboard top 10 local phone distributors in Arusha.</span>
                                        </li>
                                    </ul>
                                </section>
                            </TabsContent>

                            <TabsContent value="meetings" className="space-y-6 mt-0">
                                <Card className="bg-indigo-50 dark:bg-indigo-950/20 border-indigo-200">
                                    <CardHeader className="pb-2">
                                        <CardTitle className="text-sm font-bold flex items-center gap-2">
                                            <Info className="h-4 w-4 text-indigo-600" /> Current Agenda
                                        </CardTitle>
                                    </CardHeader>
                                    <CardContent className="space-y-3">
                                        <ul className="list-disc list-inside text-sm text-indigo-900 dark:text-indigo-200 space-y-1">
                                            <li>Review last week's sales figures</li>
                                            <li>Discuss new Import Tax regulations</li>
                                            <li>Assign logistics lead for Mbeya expansion</li>
                                        </ul>
                                        {isAdmin && <Button className="w-full bg-indigo-600 hover:bg-indigo-700 text-white text-xs h-8">Update Agenda</Button>}
                                    </CardContent>
                                </Card>

                                <section>
                                    <h3 className="text-sm font-bold mb-4 flex items-center gap-2">
                                        <FileText className="h-4 w-4 text-primary" /> Meeting Minutes
                                    </h3>
                                    <div className="grid gap-3">
                                        {[
                                            { date: 'July 25, 2024', title: 'Expansion Kickoff' },
                                            { date: 'July 18, 2024', title: 'Q2 Performance Review' },
                                        ].map((record, i) => (
                                            <div key={i} className="flex items-center justify-between p-3 border rounded-lg hover:bg-white dark:hover:bg-slate-900 cursor-pointer transition-colors">
                                                <div className="min-w-0">
                                                    <p className="text-[10px] text-muted-foreground">{record.date}</p>
                                                    <p className="text-sm font-semibold truncate">{record.title}</p>
                                                </div>
                                                <Button size="icon" variant="ghost" className="h-8 w-8"><Download className="h-4 w-4" /></Button>
                                            </div>
                                        ))}
                                    </div>
                                </section>

                                <section>
                                    <h3 className="text-sm font-bold mb-4 flex items-center gap-2">
                                        <Users className="h-4 w-4 text-primary" /> Attendance History
                                    </h3>
                                    <Table>
                                        <TableHeader>
                                            <TableRow>
                                                <TableHead className="text-[10px] h-8">Member</TableHead>
                                                <TableHead className="text-[10px] h-8 text-center">Avg %</TableHead>
                                                <TableHead className="text-[10px] h-8 text-right">Status</TableHead>
                                            </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                            <TableRow>
                                                <TableCell className="text-xs py-2">Jane D.</TableCell>
                                                <TableCell className="text-xs py-2 text-center">95%</TableCell>
                                                <TableCell className="text-xs py-2 text-right text-green-500 font-bold">Active</TableCell>
                                            </TableRow>
                                            <TableRow>
                                                <TableCell className="text-xs py-2">John S.</TableCell>
                                                <TableCell className="text-xs py-2 text-center">88%</TableCell>
                                                <TableCell className="text-xs py-2 text-right text-green-500 font-bold">Active</TableCell>
                                            </TableRow>
                                        </TableBody>
                                    </Table>
                                </section>
                            </TabsContent>

                            <TabsContent value="finance" className="space-y-6 mt-0">
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="p-4 bg-green-50 dark:bg-green-950/20 border border-green-100 rounded-xl">
                                        <p className="text-[10px] text-green-600 font-bold uppercase">Income</p>
                                        <p className="text-lg font-black text-green-700 dark:text-green-400">TZS 12.4M</p>
                                    </div>
                                    <div className="p-4 bg-red-50 dark:bg-red-950/20 border border-red-100 rounded-xl">
                                        <p className="text-[10px] text-red-600 font-bold uppercase">Expenses</p>
                                        <p className="text-lg font-black text-red-700 dark:text-green-400">TZS 4.2M</p>
                                    </div>
                                </div>

                                <section>
                                    <h3 className="text-sm font-bold mb-4 flex items-center gap-2">
                                        <DollarSign className="h-4 w-4 text-primary" /> Budget Breakdown
                                    </h3>
                                    <div className="space-y-4">
                                        {[
                                            { category: 'Marketing', spent: 1200000, budget: 2000000 },
                                            { category: 'Logistics', spent: 2500000, budget: 3000000 },
                                            { category: 'Events', spent: 500000, budget: 5000000 },
                                        ].map((b, i) => (
                                            <div key={i} className="space-y-1.5">
                                                <div className="flex justify-between text-[10px]">
                                                    <span className="font-bold">{b.category}</span>
                                                    <span>TZS {b.spent.toLocaleString()} / {b.budget.toLocaleString()}</span>
                                                </div>
                                                <Progress value={(b.spent / b.budget) * 100} className="h-1.5" />
                                            </div>
                                        ))}
                                    </div>
                                </section>

                                <Card className="border-dashed">
                                    <CardHeader className="pb-2">
                                        <CardTitle className="text-sm font-medium flex items-center gap-2">
                                            <LineChart className="h-4 w-4" /> Growth Outlook
                                        </CardTitle>
                                    </CardHeader>
                                    <CardContent>
                                        <p className="text-xs text-muted-foreground italic">"Group profitability has increased by 12% compared to last month due to lower logistics overheads."</p>
                                    </CardContent>
                                </Card>
                            </TabsContent>
                        </div>
                    </ScrollArea>

                    {isAdmin && (
                        <div className="p-4 border-t bg-white dark:bg-slate-900 flex items-center gap-2">
                            <Button className="flex-1 gap-2 bg-primary text-primary-foreground hover:bg-primary/90">
                                <Plus className="h-4 w-4" /> Update Group Hub
                            </Button>
                            <Button variant="outline" size="icon" className="border-primary text-primary hover:bg-primary/10">
                                <AlarmClock className="h-4 w-4" />
                            </Button>
                        </div>
                    )}
                </Tabs>
            </SheetContent>
        </Sheet>
    );
}

function GroupMembersDialog({ isOpen, onOpenChange, convo }: { isOpen: boolean, onOpenChange: (open: boolean) => void, convo?: ConversationData }) {
    if (!convo) return null;
    return (
        <Dialog open={isOpen} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle>Group Members</DialogTitle>
                    <DialogDescription>{convo.participants.length} members in "{convo.groupName}"</DialogDescription>
                </DialogHeader>
                <ScrollArea className="max-h-[60vh] pr-4">
                    <div className="space-y-4 py-2">
                        {convo.participants.map((uid) => {
                            const details = convo.participantDetails?.[uid];
                            const isMemberAdmin = convo.adminId === uid;
                            return (
                                <div key={uid} className="flex items-center justify-between">
                                    <div className="flex items-center gap-3">
                                        <div className="relative">
                                            <Avatar className="h-10 w-10">
                                                <AvatarImage src={details?.profilePictureUrl} />
                                                <AvatarFallback>{details?.displayName?.charAt(0) || 'U'}</AvatarFallback>
                                            </Avatar>
                                            {isMemberAdmin && (
                                                <div className="absolute -top-1 -right-1 bg-yellow-500 rounded-full p-0.5 border-2 border-white">
                                                    <Star className="h-2 w-2 text-white fill-current" />
                                                </div>
                                            )}
                                        </div>
                                        <div>
                                            <div className="flex items-center gap-2">
                                                <p className="font-medium text-sm">{details?.displayName || 'Unknown User'}</p>
                                                {isMemberAdmin && <Badge variant="secondary" className="text-[8px] h-3 px-1">Admin</Badge>}
                                            </div>
                                            <p className="text-[10px] text-muted-foreground capitalize">{convo.groupType === 'professional' ? 'Professional Partner' : 'Community Member'}</p>
                                        </div>
                                    </div>
                                    <Button variant="ghost" size="icon" className="h-8 w-8">
                                        <MoreHorizontal className="h-4 w-4" />
                                    </Button>
                                </div>
                            );
                        })}
                    </div>
                </ScrollArea>
                <DialogFooter>
                    <Button onClick={() => onOpenChange(false)}>Close</Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}

function LeaveGroupDialog({ isOpen, onOpenChange, groupName }: { isOpen: boolean, onOpenChange: (open: boolean) => void, groupName?: string }) {
    return (
        <Dialog open={isOpen} onOpenChange={onOpenChange}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Leave Group?</DialogTitle>
                    <DialogDescription>Are you sure you want to leave "{groupName}"? You will no longer receive updates or messages from this space.</DialogDescription>
                </DialogHeader>
                <DialogFooter>
                    <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
                    <Button variant="destructive" onClick={() => { onOpenChange(false); }}>Exit Group</Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}

function MediaDocsSheet({ isOpen, onOpenChange, messages }: { isOpen: boolean, onOpenChange: (open: boolean) => void, messages: Message[] }) {
    const mediaMessages = useMemo(() => messages.filter(m => m.mediaUrl), [messages]);
    const documents = useMemo(() => mediaMessages.filter(m => !m.mediaType?.startsWith('image/') && !m.mediaType?.startsWith('video/')), [mediaMessages]);
    const mediaFiles = useMemo(() => mediaMessages.filter(m => m.mediaType?.startsWith('image/') || m.mediaType?.startsWith('video/')), [mediaMessages]);

    return (
        <Sheet open={isOpen} onOpenChange={onOpenChange}>
            <SheetContent side="right" className="w-full sm:max-w-md p-0">
                <SheetHeader className="p-6 border-b">
                    <SheetTitle>Medias & Documents</SheetTitle>
                </SheetHeader>
                <ScrollArea className="h-[calc(100vh-5rem)]">
                    <div className="p-6 space-y-8">
                        <div>
                            <h3 className="text-sm font-semibold mb-4 flex items-center gap-2">
                                <ImageIcon className="h-4 w-4 text-primary" /> Medias
                            </h3>
                            {mediaFiles.length > 0 ? (
                                <div className="grid grid-cols-3 gap-2">
                                    {mediaFiles.map(m => (
                                        <div key={m.id} className="aspect-square relative rounded-md overflow-hidden bg-muted group cursor-pointer">
                                            <Image src={m.mediaUrl!} alt="Media" fill className="object-cover" />
                                            {m.mediaType?.startsWith('video/') && <div className="absolute inset-0 flex items-center justify-center bg-black/20"><Play className="h-6 w-6 text-white" /></div>}
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <p className="text-xs text-muted-foreground italic">No media shared yet.</p>
                            )}
                        </div>

                        <div>
                            <h3 className="text-sm font-semibold mb-4 flex items-center gap-2">
                                <FileText className="h-4 w-4 text-indigo-500" /> Documents
                            </h3>
                            {documents.length > 0 ? (
                                <div className="space-y-3">
                                    {documents.map(m => (
                                        <a key={m.id} href={m.mediaUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 p-3 rounded-lg border hover:bg-muted transition-colors">
                                            <div className="bg-primary/10 p-2 rounded-md"><FileText className="h-5 w-5 text-primary" /></div>
                                            <div className="flex-1 min-w-0">
                                                <p className="text-xs font-medium truncate">{m.mediaMetadata?.name || 'Attachment'}</p>
                                                <p className="text-[10px] text-muted-foreground">{(m.mediaMetadata?.size ? (m.mediaMetadata.size / 1024 / 1024).toFixed(2) : '0')} MB</p>
                                            </div>
                                            <Download className="h-4 w-4 text-muted-foreground" />
                                        </a>
                                    ))}
                                </div>
                            ) : (
                                <p className="text-xs text-muted-foreground italic">No documents shared yet.</p>
                            )}
                        </div>
                    </div>
                </ScrollArea>
            </SheetContent>
        </Sheet>
    );
}

interface MessageBubbleProps {
    message: Message;
    isOwnMessage: boolean;
    otherUser: UserProfile | null;
    conversationId: string;
    isMeeting: boolean;
    onReply: (msg: Message) => void;
    allMessages: Message[];
    isDemo?: boolean;
}

function MessageBubble({ message, isOwnMessage, otherUser, conversationId, isMeeting, onReply, allMessages, isDemo }: MessageBubbleProps) {
    const { firestore, user: currentUser } = useFirebase();
    const messageRef = useRef<HTMLDivElement>(null);
    const touchStart = useRef<number | null>(null);
    const [swipeOffset, setSwipeOffset] = useState(0);
    const [hasTriggeredHaptic, setHasTriggeredHaptic] = useState(false);

    useEffect(() => {
        if (!messageRef.current || !firestore || !currentUser || isOwnMessage || isDemo) return;

        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting && !message.readBy?.includes(currentUser.uid)) {
                    const msgDocRef = doc(firestore, 'chats', conversationId, 'messages', message.id);
                    updateDocumentNonBlocking(msgDocRef, {
                        readBy: arrayUnion(currentUser.uid)
                    });
                    observer.disconnect();
                }
            },
            { threshold: 0.8 }
        );

        observer.observe(messageRef.current);
        return () => observer.disconnect();
    }, [message, firestore, currentUser, isOwnMessage, conversationId, isDemo]);

    const handleTouchStart = (e: TouchEvent) => {
        touchStart.current = e.targetTouches[0].clientX;
        setHasTriggeredHaptic(false);
    };

    const handleTouchMove = (e: TouchEvent) => {
        if (touchStart.current === null) return;
        const currentX = e.targetTouches[0].clientX;
        const diff = currentX - touchStart.current;
        
        if (diff > 0) {
            const offset = Math.min(diff, 100);
            setSwipeOffset(offset);
            
            if (offset >= 60 && !hasTriggeredHaptic) {
                if (window.navigator.vibrate) window.navigator.vibrate(10);
                setHasTriggeredHaptic(true);
            }
        }
    };

    const handleTouchEnd = () => {
        if (swipeOffset >= 60) {
            onReply(message);
        }
        setSwipeOffset(0);
        touchStart.current = null;
    };

    const repliedMessage = useMemo(() => {
        if (!message.replyToId) return null;
        return allMessages.find(m => m.id === message.replyToId);
    }, [message.replyToId, allMessages]);

    const isRead = isOwnMessage && (otherUser && message.readBy?.includes(otherUser.id)) || (isDemo && isOwnMessage);
    const sentAt = message.timestamp?.toDate ? format(message.timestamp.toDate(), 'p') : '';

    return (
        <div 
            ref={messageRef} 
            className={cn("flex items-end gap-2 relative group", isOwnMessage ? 'justify-end' : '')}
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
            style={{ transform: `translateX(${swipeOffset}px)`, transition: touchStart.current ? 'none' : 'transform 0.3s cubic-bezier(0.18, 0.89, 0.32, 1.28)' }}
        >
            {swipeOffset > 20 && (
                <div className="absolute -left-10 top-1/2 -translate-y-1/2 opacity-50 animate-in fade-in zoom-in duration-200">
                    <Reply className={cn("h-5 w-5", swipeOffset >= 60 ? "text-primary opacity-100 scale-110" : "text-muted-foreground")} />
                </div>
            )}

            {!isOwnMessage && (
                <Avatar className="h-8 w-8 self-end">
                    <AvatarImage src={otherUser?.profilePictureUrl} />
                    <AvatarFallback className={isMeeting ? "bg-indigo-800 text-white" : ""}>
                        {otherUser?.displayName?.charAt(0) || 'U'}
                    </AvatarFallback>
                </Avatar>
            )}
            <div className="max-w-[80%]">
                <div className={cn(
                    "rounded-2xl p-3 text-sm shadow-sm relative", 
                    isOwnMessage 
                        ? (isMeeting ? 'bg-white text-indigo-900 rounded-br-none' : 'bg-primary text-primary-foreground rounded-br-none') 
                        : (isMeeting ? 'bg-indigo-800 text-white rounded-bl-none' : 'bg-muted rounded-bl-none')
                )}>
                    {repliedMessage && (
                        <div className={cn(
                            "mb-2 p-2 rounded-lg text-[10px] border-l-4 opacity-80 min-w-[100px]",
                            isOwnMessage ? "bg-black/10 border-white/50" : "bg-white/10 border-primary"
                        )}>
                            <p className="font-bold uppercase mb-0.5">Reference</p>
                            <p className="truncate italic">{repliedMessage.text || "Media message"}</p>
                        </div>
                    )}
                    <MediaDisplay message={message} />
                    {message.text && <p className="whitespace-pre-wrap">{message.text}</p>}
                </div>
                 <div className={cn("text-[10px] mt-1 flex items-center gap-1", isOwnMessage ? 'justify-end' : '', isMeeting ? 'text-indigo-300' : 'text-muted-foreground')}>
                    <span>{sentAt}</span>
                    {isOwnMessage && (isRead ? <CheckCheck className={cn("h-3 w-3", isMeeting ? "text-indigo-600" : "text-blue-500")} /> : <Check className="h-3 w-3" />)}
                 </div>
            </div>
            {isOwnMessage && (
                <Avatar className="h-8 w-8 self-end">
                    <AvatarImage src={currentUser?.photoURL || undefined} />
                    <AvatarFallback className={isMeeting ? "bg-indigo-800 text-white" : ""}>
                        {currentUser?.displayName?.charAt(0) || 'Me'}
                    </AvatarFallback>
                </Avatar>
            )}
        </div>
    );
}

function MediaDisplay({ message }: { message: Message }) {
    if (!message.mediaUrl || !message.mediaType) return null;

    if (message.mediaType.startsWith('image/')) {
        return (
            <a href={message.mediaUrl} target="_blank" rel="noopener noreferrer" className="block mb-1">
                <Image src={message.mediaUrl} alt={message.mediaMetadata?.name || 'Sent image'} width={300} height={300} className="rounded-xl object-cover max-w-full" />
            </a>
        );
    }
    if (message.mediaType.startsWith('video/')) {
        return <video src={message.mediaUrl} controls className="rounded-xl w-full max-w-xs mb-1" />;
    }
    if (message.mediaType.startsWith('audio/')) {
        return <AudioPlayer src={message.mediaUrl} />;
    }
    
    return (
        <a href={message.mediaUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 bg-black/10 p-3 rounded-xl hover:bg-black/20 mb-1 transition-colors">
            <div className="bg-white/20 p-2 rounded-lg">
                <FileText className="h-6 w-6" />
            </div>
            <div className="flex-1 min-w-0">
                <p className="font-semibold text-xs truncate">{message.mediaMetadata?.name || 'File'}</p>
                {message.mediaMetadata?.size && <p className="text-[10px] opacity-70">{(message.mediaMetadata.size / 1024 / 1024).toFixed(2)} MB</p>}
            </div>
            <Download className="h-4 w-4 shrink-0" />
        </a>
    );
}


function AudioPlayer({ src }: { src: string }) {
    const audioRef = useRef<HTMLAudioElement>(null);
    const [isPlaying, setIsPlaying] = useState(false);
    const [duration, setDuration] = useState(0);
    const [currentTime, setCurrentTime] = useState(0);

    const togglePlayPause = () => {
        const audio = audioRef.current;
        if (!audio) return;
        if (isPlaying) {
            audio.pause();
        } else {
            audio.play();
        }
        setIsPlaying(!isPlaying);
    };

    useEffect(() => {
        const audio = audioRef.current;
        if (audio) {
            const setAudioData = () => { setDuration(audio.duration); setCurrentTime(audio.currentTime); };
            const setAudioTime = () => setCurrentTime(audio.currentTime);
            const onEnded = () => setIsPlaying(false);
            
            audio.addEventListener('loadeddata', setAudioData);
            audio.addEventListener('timeupdate', setAudioTime);
            audio.addEventListener('ended', onEnded);

            return () => {
                audio.removeEventListener('loadeddata', setAudioData);
                audio.removeEventListener('timeupdate', setAudioTime);
                audio.removeEventListener('ended', onEnded);
            };
        }
    }, []);
    
    const progress = duration > 0 ? (currentTime / duration) * 100 : 0;
    const formatTime = (time: number) => new Date(time * 1000).toISOString().substr(14, 5);

    return (
        <div className="flex items-center gap-2 w-64 max-w-full bg-white/10 p-2 rounded-xl">
            <audio ref={audioRef} src={src} preload="metadata"></audio>
            <Button onClick={togglePlayPause} size="icon" variant="ghost" className="h-8 w-8 flex-shrink-0 hover:bg-white/20 rounded-full text-current">
                {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
            </Button>
            <div className="relative flex-1 h-1 bg-white/20 rounded-full overflow-hidden">
                 <div className="absolute h-full bg-white rounded-full transition-all" style={{ width: `${progress}%` }}></div>
            </div>
            <span className="text-[10px] font-mono w-10 text-right opacity-70">
                {duration > 0 ? formatTime(currentTime) : "00:00"}
            </span>
        </div>
    );
}
