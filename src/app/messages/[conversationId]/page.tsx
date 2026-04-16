'use client';

import React, { useState, useEffect, useRef, useMemo, type FormEvent, type TouchEvent } from 'react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useCollection, useDoc, useFirebase, useMemoFirebase } from '@/firebase';
import { addDocumentNonBlocking, setDocumentNonBlocking, updateDocumentNonBlocking } from '@/firebase/non-blocking-updates';
import { cn } from '@/lib/utils';
import { collection, doc, orderBy, query, serverTimestamp, arrayUnion, Timestamp, where } from 'firebase/firestore';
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
    FileUp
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
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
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
    ],
    'demo_community': [
        { id: 'cm1', text: 'Who is ready for the festival next month?!', senderId: 'user1', timestamp: { toDate: () => new Date(Date.now() - 10000000) } },
        { id: 'cm2', text: 'I already got my tickets! 🎟️', senderId: 'user2', timestamp: { toDate: () => new Date(Date.now() - 8000000) } }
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

    const isAdmin = useMemo(() => {
        return (currentUser && convo?.adminId === currentUser.uid) || (isDemo && conversationId === 'demo_tech_group');
    }, [currentUser, convo?.adminId, isDemo, conversationId]);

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

    const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>, category?: string) => {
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

        } catch (error) {
            console.error("Error uploading media:", error);
            toast({ variant: 'destructive', title: 'Upload Failed', description: 'Could not send the file.' });
        } finally {
            setIsUploading(false);
            setIsGalleryPickerOpen(false);
        }
    };

    const handleShareLocation = async () => {
        if (isDemo) return toast({ title: "Demo Mode" });
        
        if (!navigator.geolocation) {
            toast({ variant: 'destructive', title: 'Location not supported' });
            return;
        }

        toast({ title: "Requesting Location...", description: "Please ensure your GPS is ON." });

        navigator.geolocation.getCurrentPosition(
            (pos) => {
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
            },
            (error) => {
                const description = error.code === 1 
                    ? "Please enable location permissions in your settings."
                    : "Make sure your GPS is turned on and try again.";
                toast({
                    variant: 'destructive',
                    title: 'Location Access Failed',
                    description: description,
                });
            },
            { enableHighAccuracy: true, timeout: 5000, maximumAge: 0 }
        );
    };

    const handleShareContact = async () => {
        if (isDemo) {
            toast({ title: "Demo Mode", description: "In a real app, this would open your phone's contact picker." });
            return;
        }

        // Try using native Contact Picker API if supported
        if ('contacts' in navigator && 'select' in (navigator as any).contacts) {
            try {
                const props = ['name', 'email', 'tel'];
                const opts = { multiple: false };
                const contacts = await (navigator as any).contacts.select(props, opts);
                if (contacts.length > 0) {
                    const contact = contacts[0];
                    const name = contact.name?.[0] || 'Unknown';
                    const tel = contact.tel?.[0] || '';
                    const email = contact.email?.[0] || '';
                    
                    const text = `👤 Contact Shared: ${name}\n📞 ${tel}\n📧 ${email}`;
                    
                    if (!currentUser || !messagesCollectionRef) return;
                    addDocumentNonBlocking(messagesCollectionRef, {
                        text,
                        senderId: currentUser.uid,
                        timestamp: serverTimestamp(),
                        readBy: [currentUser.uid],
                    });
                    updateConversationMetadata('👤 Contact Shared');
                }
            } catch (err) {
                toast({ variant: 'destructive', title: 'Contact Access Denied' });
            }
        } else {
            toast({ title: "Sharing Simulated", description: "Sharing 'Jane Doe' from your Google Contacts." });
            // Fallback for simulation
             if (!currentUser || !messagesCollectionRef) return;
             addDocumentNonBlocking(messagesCollectionRef, {
                 text: `👤 Contact Shared: Jane Doe\n📞 +255 712 345 678\n📧 jane.doe@example.com`,
                 senderId: currentUser.uid,
                 timestamp: serverTimestamp(),
                 readBy: [currentUser.uid],
             });
             updateConversationMetadata('👤 Contact Shared');
        }
    };

    const handleShareListing = (listing: Product) => {
        if (isDemo) return toast({ title: "Demo Mode" });
        if (!currentUser || !messagesCollectionRef) return;

        const text = `📦 Check out my listing: ${listing.brand} ${listing.model}\n💰 ${listing.currency} ${listing.price.toLocaleString()}\n🔗 View here: /phones/${listing.id}`;
        
        addDocumentNonBlocking(messagesCollectionRef, {
            text,
            senderId: currentUser.uid,
            timestamp: serverTimestamp(),
            listingId: listing.id,
            readBy: [currentUser.uid],
        });

        updateConversationMetadata(`📦 Listing: ${listing.brand}`);
        setIsListingPickerOpen(false);
        toast({ title: "Listing Shared!" });
    };

    const sendGameInvite = (gameType: 'rps' | 'tictactoe') => {
        const code = Math.floor(100000 + Math.random() * 900000).toString();
        const gameName = gameType === 'rps' ? 'Rock Paper Scissors' : 'X and O';
        const gamePath = gameType === 'rps' ? 'rps' : 'tictactoe';
        const inviteLink = `${window.location.origin}/gaming/${gamePath}/${code}`;
        const inviteMsg = `🎮 Let's play ${gameName}! Join here: ${inviteLink}`;

        if (isDemo) {
            toast({ 
                title: "Game Invite (Demo Mode)", 
                description: `Invite for ${gameName} would be sent.`,
                action: <Button variant="outline" size="sm" onClick={() => router.push(`/gaming/${gamePath}/${code}`)}>Join Now</Button>
            });
            return;
        }

        if (!currentUser || !messagesCollectionRef) {
            toast({ variant: 'destructive', title: 'Error', description: 'You must be logged in to send invites.' });
            return;
        }

        addDocumentNonBlocking(messagesCollectionRef, {
            text: inviteMsg,
            senderId: currentUser.uid,
            timestamp: serverTimestamp(),
            readBy: [currentUser.uid],
        });

        updateConversationMetadata(`🎮 Game Invite: ${gameName}`);
        toast({ title: "Invite Sent!", description: `Link for ${gameName} sent to chat.` });
        
        router.push(`/gaming/${gamePath}/${code}`);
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
                                    <DropdownMenuLabel>Duo Games</DropdownMenuLabel>
                                    <DropdownMenuSeparator />
                                    <DropdownMenuItem onClick={() => sendGameInvite('rps')}>
                                        <Scissors className="mr-2 h-4 w-4" /> Rock Paper Scissors
                                    </DropdownMenuItem>
                                    <DropdownMenuItem onClick={() => sendGameInvite('tictactoe')}>
                                        <Hash className="mr-2 h-4 w-4" /> X and O (Tic-Tac-Toe)
                                    </DropdownMenuItem>
                                </DropdownMenuContent>
                            </DropdownMenu>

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
                                            <DropdownMenuItem onClick={() => toast({ title: "Contact Details", description: "Jane Doe: +255 123 456 789" })}>
                                                <BookUser className="mr-2 h-4 w-4" /> Contact Details
                                            </DropdownMenuItem>
                                            <DropdownMenuItem onClick={() => otherUserId && !isDemo && router.push(`/profile/${otherUserId}`)}>
                                                <User className="mr-2 h-4 w-4" /> View Profile
                                            </DropdownMenuItem>
                                        </>
                                    )}
                                    
                                    <DropdownMenuSeparator />
                                    
                                    <DropdownMenuItem onClick={() => setIsMediaDocsOpen(true)}>
                                        <FolderOpen className="mr-2 h-4 w-4" /> Medias & Documents
                                    </DropdownMenuItem>
                                    
                                    <DropdownMenuSeparator />
                                    
                                    <DropdownMenuItem onClick={() => setIsReportDialogOpen(true)}>
                                        <Flag className="mr-2 h-4 w-4" /> Report Misconduct
                                    </DropdownMenuItem>
                                    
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
                    {isLoading && !isDemo && <p className="text-center text-muted-foreground text-xs py-10">Loading history...</p>}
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
                    <div className="flex items-center gap-1">
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="icon" className={cn("h-10 w-10 rounded-full", isMeeting ? "text-white hover:bg-white/10" : "hover:bg-primary/10")}>
                                    <Plus className={cn("h-6 w-6", isMeeting ? "text-indigo-300" : "text-primary")} />
                                </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="start" className="w-64 p-2">
                                <DropdownMenuItem onClick={handleShareContact} className="gap-3 py-3">
                                    <Smartphone className="h-5 w-5 text-blue-500" />
                                    <div className="flex flex-col">
                                        <span className="font-semibold text-sm">Phone Contacts</span>
                                        <span className="text-[10px] text-muted-foreground">Share from phone or Google</span>
                                    </div>
                                </DropdownMenuItem>
                                <DropdownMenuItem onClick={() => setIsGalleryPickerOpen(true)} className="gap-3 py-3">
                                    <ImagePlus className="h-5 w-5 text-purple-500" />
                                    <div className="flex flex-col">
                                        <span className="font-semibold text-sm">Gallery & Files</span>
                                        <span className="text-[10px] text-muted-foreground">Photos, Videos, Documents</span>
                                    </div>
                                </DropdownMenuItem>
                                <DropdownMenuItem onClick={handleShareLocation} className="gap-3 py-3">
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
                                className={cn(
                                    "absolute left-1 h-8 w-8 rounded-full",
                                    isMeeting ? "text-indigo-300 hover:bg-white/10" : "text-muted-foreground hover:bg-primary/10"
                                )}
                                onClick={() => {
                                    // Focus the input to trigger the system keyboard (which has emojis)
                                    const inputElement = document.querySelector('input[placeholder="Type a message..."]') as HTMLInputElement;
                                    inputElement?.focus();
                                }}
                            >
                                <Smile className="h-5 w-5" />
                            </Button>
                            <Input 
                                value={messageText}
                                onChange={(e) => setMessageText(e.target.value)}
                                placeholder="Type a message..."
                                autoComplete="off"
                                className={cn(
                                    "pl-10 pr-4 rounded-full border-none focus-visible:ring-1",
                                    isMeeting ? "bg-indigo-800 text-white placeholder:text-indigo-400" : "bg-muted/50"
                                )}
                                onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                            />
                        </div>

                        {messageText.trim() ? (
                            <Button size="icon" className={cn("h-10 w-10 rounded-full", isMeeting ? "bg-white text-indigo-900" : "bg-primary")} onClick={() => handleSendMessage()}>
                                <Send className="h-5 w-5" />
                            </Button>
                        ) : (
                            <Button size="icon" variant="ghost" className={cn("h-10 w-10 rounded-full", isMeeting ? "text-indigo-300" : "text-primary")} onClick={startRecording}>
                                <Mic className="h-6 w-6" />
                            </Button>
                        )}
                        <input type="file" ref={fileInputRef} className="hidden" onChange={handleFileSelect} />
                    </div>
                )}
            </footer>

            <ProfessionalToolbox 
                isOpen={isToolboxOpen}
                onOpenChange={setIsToolboxOpen}
                convo={convo}
                isAdmin={isAdmin}
            />

            {/* Categorized Gallery Picker */}
            <Sheet open={isGalleryPickerOpen} onOpenChange={setIsGalleryPickerOpen}>
                <SheetContent side="bottom" className="h-[50vh] rounded-t-3xl p-0 overflow-hidden">
                    <SheetHeader className="p-6 pb-2">
                        <SheetTitle>Share Files</SheetTitle>
                    </SheetHeader>
                    <Tabs defaultValue="photos" className="w-full h-full flex flex-col">
                        <TabsList className="grid w-full grid-cols-3 mx-6 mb-4">
                            <TabsTrigger value="photos" className="gap-2"><ImageIcon className="h-4 w-4"/> Photos</TabsTrigger>
                            <TabsTrigger value="videos" className="gap-2"><Video className="h-4 w-4"/> Videos</TabsTrigger>
                            <TabsTrigger value="docs" className="gap-2"><FileText className="h-4 w-4"/> Docs</TabsTrigger>
                        </TabsList>
                        <ScrollArea className="flex-1 px-6 pb-20">
                            <TabsContent value="photos" className="m-0">
                                <div className="grid grid-cols-3 gap-2">
                                    <div 
                                        className="aspect-square bg-muted rounded-xl flex flex-col items-center justify-center cursor-pointer hover:bg-muted/80"
                                        onClick={() => { fileInputRef.current!.accept = "image/*"; fileInputRef.current?.click(); }}
                                    >
                                        <Camera className="h-6 w-6 mb-2 text-primary" />
                                        <span className="text-[10px] font-bold">TAKE PHOTO</span>
                                    </div>
                                    {[1, 2, 3, 4, 5].map(i => (
                                        <div key={i} className="aspect-square bg-muted rounded-xl relative overflow-hidden group">
                                            <Image src={`https://picsum.photos/seed/p${i}/200`} fill className="object-cover" alt="Recent" />
                                        </div>
                                    ))}
                                </div>
                            </TabsContent>
                            <TabsContent value="videos" className="m-0">
                                <div className="grid grid-cols-2 gap-4">
                                     <div 
                                        className="aspect-video bg-muted rounded-xl flex flex-col items-center justify-center cursor-pointer"
                                        onClick={() => { fileInputRef.current!.accept = "video/*"; fileInputRef.current?.click(); }}
                                    >
                                        <Video className="h-6 w-6 mb-2 text-primary" />
                                        <span className="text-[10px] font-bold">RECORD VIDEO</span>
                                    </div>
                                </div>
                            </TabsContent>
                            <TabsContent value="docs" className="m-0">
                                <div className="space-y-2">
                                     <div 
                                        className="p-4 bg-muted rounded-xl flex items-center gap-4 cursor-pointer"
                                        onClick={() => { fileInputRef.current!.accept = ".pdf,.docx,.xlsx"; fileInputRef.current?.click(); }}
                                    >
                                        <div className="h-10 w-10 bg-primary/10 rounded-lg flex items-center justify-center">
                                            <FileUp className="h-5 w-5 text-primary" />
                                        </div>
                                        <div>
                                            <p className="text-sm font-bold">Upload Document</p>
                                            <p className="text-[10px] text-muted-foreground">PDF, DOCX, XLSX (Max 25MB)</p>
                                        </div>
                                    </div>
                                </div>
                            </TabsContent>
                        </ScrollArea>
                    </Tabs>
                </SheetContent>
            </Sheet>

            {/* Marketplace Listing Picker */}
            <Dialog open={isListingPickerOpen} onOpenChange={setIsListingPickerOpen}>
                <DialogContent className="max-w-md h-[70vh] flex flex-col p-0 overflow-hidden">
                    <DialogHeader className="p-6 border-b">
                        <DialogTitle>Share Your Listing</DialogTitle>
                        <DialogDescription>Quickly share one of your published items with the community.</DialogDescription>
                    </DialogHeader>
                    <ScrollArea className="flex-1 p-6">
                        <div className="grid grid-cols-2 gap-4">
                            {userListings.length > 0 ? userListings.map(listing => (
                                <div 
                                    key={listing.id} 
                                    className="border rounded-xl overflow-hidden cursor-pointer hover:ring-2 hover:ring-primary transition-all bg-card"
                                    onClick={() => handleShareListing(listing)}
                                >
                                    <div className="relative aspect-square">
                                        <Image src={listing.imageUrls[0]} alt={listing.model} fill className="object-cover" />
                                    </div>
                                    <div className="p-2">
                                        <p className="text-xs font-bold truncate">{listing.brand} {listing.model}</p>
                                        <p className="text-[10px] text-primary font-black">{listing.currency} {listing.price.toLocaleString()}</p>
                                    </div>
                                </div>
                            )) : (
                                <div className="col-span-2 text-center py-10 text-muted-foreground">
                                    <ShoppingBag className="h-12 w-12 mx-auto mb-2 opacity-20" />
                                    <p className="text-sm">You haven't listed any items yet.</p>
                                    <Button variant="link" onClick={() => router.push('/publish/item')}>Start Selling</Button>
                                </div>
                            )}
                        </div>
                    </ScrollArea>
                </DialogContent>
            </Dialog>

            <Dialog open={isMembersDialogOpen} onOpenChange={setIsMembersDialogOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Group Members</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4">
                        {convo?.participants.map(p => (
                            <div key={p} className="flex items-center gap-3">
                                <Avatar className="h-8 w-8"><AvatarFallback>U</AvatarFallback></Avatar>
                                <span className="text-sm">{convo.participantDetails?.[p]?.displayName || p}</span>
                            </div>
                        ))}
                    </div>
                </DialogContent>
            </Dialog>

            <ReportDialog 
                isOpen={isReportDialogOpen} 
                onOpenChange={setIsReportDialogOpen} 
                reportedUserId={otherUserId || conversationId}
                reportedContentType={convo?.isGroup ? 'post' : 'profile'}
            />

            <Dialog open={isClearChatOpen} onOpenChange={setIsClearChatOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Clear Chat History?</DialogTitle>
                        <DialogDescription>This will permanently remove messages for you.</DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setIsClearChatOpen(false)}>Cancel</Button>
                        <Button variant="destructive" onClick={() => { setIsClearChatOpen(false); toast({ title: "Cleared" }); }}>Clear</Button>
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
            <SheetContent side="right" className="w-full sm:max-w-xl p-0 flex flex-col">
                <SheetHeader className="p-6 border-b">
                    <div className="flex items-center gap-3">
                        <Briefcase className="h-6 w-6 text-primary" />
                        <SheetTitle>Professional Toolbox</SheetTitle>
                    </div>
                </SheetHeader>

                <Tabs defaultValue="overview" className="flex-1 flex flex-col">
                    <TabsList className="w-full justify-start px-6 border-b rounded-none h-12 bg-transparent">
                        <TabsTrigger value="overview">Overview</TabsTrigger>
                        <TabsTrigger value="planning">Planning</TabsTrigger>
                        <TabsTrigger value="finance">Finance</TabsTrigger>
                    </TabsList>

                    <ScrollArea className="flex-1">
                        <div className="p-6 space-y-8">
                            <TabsContent value="overview" className="mt-0 space-y-6">
                                <Card>
                                    <CardHeader className="pb-2">
                                        <CardTitle className="text-sm font-medium flex items-center gap-2">
                                            <Target className="h-4 w-4 text-primary" />
                                            Main Objective
                                        </CardTitle>
                                    </CardHeader>
                                    <CardContent>
                                        <p className="text-sm">Establish a leading tech retail presence in Arusha by Q4 2025.</p>
                                    </CardContent>
                                </Card>
                                <section>
                                    <h3 className="text-xs font-bold uppercase text-muted-foreground mb-4">Performance</h3>
                                    <div className="space-y-4">
                                        <div className="space-y-1.5">
                                            <div className="flex justify-between text-xs"><span>Market Reach</span><span className="font-bold">78%</span></div>
                                            <Progress value={78} className="h-1" />
                                        </div>
                                        <div className="space-y-1.5">
                                            <div className="flex justify-between text-xs"><span>Inventory Turnover</span><span className="font-bold">42%</span></div>
                                            <Progress value={42} className="h-1" />
                                        </div>
                                    </div>
                                </section>
                            </TabsContent>

                            <TabsContent value="planning" className="mt-0">
                                <div className="space-y-4">
                                    {[
                                        { time: '09:00 AM', event: 'Daily Sync', status: 'done' },
                                        { time: '11:30 AM', event: 'Vendor Negotiation', status: 'pending' },
                                    ].map((item, i) => (
                                        <div key={i} className="flex items-center gap-4 p-3 rounded-lg border bg-muted/30">
                                            <div className="text-[10px] font-mono text-muted-foreground w-16">{item.time}</div>
                                            <div className="flex-1 text-sm font-medium">{item.event}</div>
                                            {item.status === 'done' ? <CheckCircle2 className="h-4 w-4 text-green-500" /> : <Clock className="h-4 w-4 text-amber-500" />}
                                        </div>
                                    ))}
                                </div>
                            </TabsContent>

                            <TabsContent value="finance" className="mt-0 space-y-6">
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="p-4 bg-green-50 rounded-xl">
                                        <p className="text-[10px] text-green-600 font-bold uppercase">Income</p>
                                        <p className="text-lg font-black text-green-700">TZS 12.4M</p>
                                    </div>
                                    <div className="p-4 bg-red-50 rounded-xl">
                                        <p className="text-[10px] text-red-600 font-bold uppercase">Expenses</p>
                                        <p className="text-lg font-black text-red-700">TZS 4.2M</p>
                                    </div>
                                </div>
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
