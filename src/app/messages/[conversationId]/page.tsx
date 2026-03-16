'use client';

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useCollection, useDoc, useFirebase, useMemoFirebase } from '@/firebase';
import { addDocumentNonBlocking, setDocumentNonBlocking, updateDocumentNonBlocking } from '@/firebase/non-blocking-updates';
import { cn } from '@/lib/utils';
import { collection, doc, orderBy, query, serverTimestamp, arrayUnion } from 'firebase/firestore';
import { format } from 'date-fns';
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
    Gavel, 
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
    Shield
} from 'lucide-react';
import { useParams, useRouter, notFound } from 'next/navigation';
import { useEffect, useRef, useState, type FormEvent, useMemo } from 'react';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { useToast } from '@/hooks/use-toast';
import Image from 'next/image';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
    DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { ReportDialog } from '@/components/report-dialog';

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
    
    const scrollAreaRef = useRef<HTMLDivElement>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const [isRecording, setIsRecording] = useState(false);
    const [recordingTime, setRecordingTime] = useState(0);
    const [isUploading, setIsUploading] = useState(false);
    const mediaRecorderRef = useRef<MediaRecorder | null>(null);
    const recordingIntervalRef = useRef<NodeJS.Timeout | null>(null);
    
    // Fetch conversation metadata
    const convoDocRef = useMemoFirebase(() => {
        if (!firestore || !conversationId) return null;
        return doc(firestore, 'chats', conversationId);
    }, [firestore, conversationId]);

    const { data: convo } = useDoc<ConversationData>(convoDocRef);

    const otherUserId = useMemo(() => {
        if (!currentUser || convo?.isGroup) return null;
        const participants = conversationId.split('_');
        return participants.find(p => p !== currentUser.uid);
    }, [conversationId, currentUser, convo?.isGroup]);

    const otherUserDocRef = useMemoFirebase(() => {
        if (!firestore || !otherUserId) return null;
        return doc(firestore, 'users', otherUserId);
    }, [firestore, otherUserId]);

    const { data: otherUser } = useDoc<UserProfile>(otherUserDocRef);

    const messagesCollectionRef = useMemoFirebase(() => {
        if (!firestore) return null;
        return collection(firestore, 'chats', conversationId, 'messages');
    }, [firestore, conversationId]);

    const messagesQuery = useMemoFirebase(() => {
        if (!messagesCollectionRef) return null;
        return query(messagesCollectionRef, orderBy('timestamp', 'asc'));
    }, [messagesCollectionRef]);

    const { data: allMessages, isLoading } = useCollection<Message>(messagesQuery);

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

    const updateConversationMetadata = (lastMessageText: string) => {
        if (!currentUser || !firestore) return;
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
        if (!trimmedMessage || !currentUser || !messagesCollectionRef) return;
        
        addDocumentNonBlocking(messagesCollectionRef, {
            text: trimmedMessage,
            senderId: currentUser.uid,
            timestamp: serverTimestamp(),
            readBy: [currentUser.uid],
        });
        
        updateConversationMetadata(trimmedMessage);
        sendNotification(trimmedMessage);
        setMessageText('');
    };

    const sendNotification = (messageContent: string) => {
        if (convo?.isGroup) return; // Group notifications logic can be added later
        if (!otherUserId || !currentUser?.displayName) return;
        fetch('/api/send-notification', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                receiverId: otherUserId,
                senderName: currentUser.displayName,
                messageText: messageContent,
            }),
        }).catch(err => console.error("Notification trigger failed:", err));
    }

     const startRecording = async () => {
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
        const file = event.target.files?.[0];
        if (file) {
            sendMediaMessage(file);
        }
    };

    const sendMediaMessage = async (file: File) => {
        if (!currentUser || !storage || !messagesCollectionRef) return;
        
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
        toast({ title: `${feature}`, description: "This feature is coming soon!" });
    };

    if (!currentUser) {
        router.push('/login');
        return null;
    }

    const headerTitle = convo?.isGroup ? (convo.groupName || 'Group Chat') : (otherUser?.displayName || 'Chat');
    const headerAvatar = convo?.isGroup ? convo.groupAvatar : otherUser?.profilePictureUrl;

    return (
        <div className="container max-w-2xl mx-auto p-0 flex flex-col h-full bg-background">
            <header className="flex items-center gap-4 py-4 border-b bg-background sticky top-0 z-10 px-4">
                {isSearching ? (
                    <div className="flex items-center gap-2 w-full animate-in slide-in-from-top-2 duration-200">
                        <Button variant="ghost" size="icon" onClick={() => { setIsSearching(false); setSearchQuery(''); }}>
                            <ArrowLeft />
                        </Button>
                        <div className="relative flex-1">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                            <Input 
                                placeholder="Search messages..." 
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="pl-10 rounded-full bg-muted/50 border-none h-10 focus-visible:ring-1"
                                autoFocus
                            />
                        </div>
                    </div>
                ) : (
                    <>
                        <Button variant="ghost" size="icon" onClick={() => router.back()}>
                            <ArrowLeft />
                        </Button>
                        <Avatar className="cursor-pointer" onClick={() => !convo?.isGroup && otherUserId && router.push(`/profile/${otherUserId}`)}>
                            <AvatarImage src={headerAvatar} />
                            <AvatarFallback>
                                {convo?.isGroup ? <Shield className="h-5 w-5" /> : (headerTitle?.charAt(0) || 'U')}
                            </AvatarFallback>
                        </Avatar>
                        <div className="flex-1 cursor-pointer" onClick={() => !convo?.isGroup && otherUserId && router.push(`/profile/${otherUserId}`)}>
                            <h2 className="font-semibold text-lg line-clamp-1">{headerTitle}</h2>
                            <p className="text-[10px] text-green-500 font-medium">
                                {convo?.isGroup ? `${convo.participants.length} members` : 'Online'}
                            </p>
                        </div>
                        
                        <div className="flex items-center">
                            <Button variant="ghost" size="icon" onClick={() => setIsSearching(true)}>
                                <Search className="h-5 w-5" />
                            </Button>
                            <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                    <Button variant="ghost" size="icon">
                                        <MoreVertical className="h-5 w-5" />
                                    </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end" className="w-64">
                                    <DropdownMenuItem onClick={() => setIsSearching(true)}>
                                        <Search className="mr-2 h-4 w-4" /> Search Messages
                                    </DropdownMenuItem>
                                    
                                    {convo?.isGroup ? (
                                        <DropdownMenuItem onClick={() => handleFeatureAction('Group Members')}>
                                            <Users className="mr-2 h-4 w-4" /> View Group Members
                                        </DropdownMenuItem>
                                    ) : (
                                        <>
                                            <DropdownMenuItem onClick={() => handleFeatureAction('Contact Details')}>
                                                <BookUser className="mr-2 h-4 w-4" /> Contact Details
                                            </DropdownMenuItem>
                                            <DropdownMenuItem onClick={() => otherUserId && router.push(`/profile/${otherUserId}`)}>
                                                <User className="mr-2 h-4 w-4" /> View Profile
                                            </DropdownMenuItem>
                                        </>
                                    )}
                                    
                                    <DropdownMenuSeparator />
                                    
                                    <DropdownMenuItem onClick={() => handleFeatureAction('Themes')}>
                                        <Palette className="mr-2 h-4 w-4" /> Chat Themes
                                    </DropdownMenuItem>
                                    <DropdownMenuItem onClick={() => handleFeatureAction('Media & Docs')}>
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
                                        <DropdownMenuItem onClick={() => handleFeatureAction('Leave Group')} className="text-destructive">
                                            <LogOut className="mr-2 h-4 w-4" /> Leave/Exit Group
                                        </DropdownMenuItem>
                                    ) : (
                                        <DropdownMenuItem onClick={() => handleFeatureAction('Blocked')} className="text-destructive">
                                            <Ban className="mr-2 h-4 w-4" /> Block User
                                        </DropdownMenuItem>
                                    )}
                                    
                                    <DropdownMenuItem onClick={() => handleFeatureAction('Chat Cleared')} className="text-destructive">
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
                    {isLoading && <p className="text-center text-muted-foreground text-xs py-10">Loading conversation history...</p>}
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
                            isOwnMessage={msg.senderId === currentUser.uid}
                            otherUser={otherUser}
                            conversationId={conversationId}
                        />
                    ))}
                </div>
            </ScrollArea>
            
            <footer className="py-4 sticky bottom-0 bg-background px-4 border-t">
                {isRecording ? (
                     <div className="flex items-center gap-2">
                        <Button variant="destructive" size="icon" onClick={stopRecording}>
                            <Square />
                        </Button>
                        <div className="flex-1 bg-muted rounded-full h-10 flex items-center px-4">
                            <div className="w-2 h-2 bg-destructive rounded-full animate-pulse mr-2"></div>
                            <p className="text-sm text-muted-foreground font-mono">
                                {new Date(recordingTime * 1000).toISOString().substr(14, 5)}
                            </p>
                        </div>
                    </div>
                ) : (
                    <div className="flex flex-col gap-2">
                        <div className="flex items-center gap-1">
                            <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                    <Button variant="ghost" size="icon" className="h-10 w-10 rounded-full hover:bg-primary/10">
                                        <Plus className="h-6 w-6 text-primary" />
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

                            <Button variant="ghost" size="icon" className="h-10 w-10 rounded-full" onClick={() => fileInputRef.current?.click()}>
                                <Camera className="h-6 w-6 text-muted-foreground" />
                            </Button>

                            <div className="flex-1 relative flex items-center">
                                <Input 
                                    value={messageText}
                                    onChange={(e) => setMessageText(e.target.value)}
                                    placeholder="Type a message..."
                                    autoComplete="off"
                                    className="pr-10 rounded-full bg-muted/50 border-none focus-visible:ring-1"
                                    onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                                />
                                <Button variant="ghost" size="icon" className="absolute right-1 h-8 w-8 rounded-full" onClick={() => handleFeatureAction('Emojis')}>
                                    <Smile className="h-5 w-5 text-muted-foreground" />
                                </Button>
                            </div>

                            {messageText.trim() ? (
                                <Button size="icon" className="h-10 w-10 rounded-full shadow-md" onClick={() => handleSendMessage()}>
                                    <Send className="h-5 w-5" />
                                </Button>
                            ) : (
                                <div className="flex items-center gap-1">
                                    <Button size="icon" variant="ghost" className="h-10 w-10 rounded-full" onClick={startRecording}>
                                        <Mic className="h-6 w-6 text-primary" />
                                    </Button>
                                    <Button size="icon" variant="ghost" className="h-10 w-10 rounded-full" onClick={() => handleFeatureAction('Auction Bid Triggered')}>
                                        <Gavel className="h-6 w-6 text-amber-600" />
                                    </Button>
                                </div>
                            )}
                        </div>
                        <input type="file" ref={fileInputRef} className="hidden" onChange={handleFileSelect} multiple />
                    </div>
                )}
            </footer>

            {(otherUserId || convo?.isGroup) && (
                <ReportDialog 
                    isOpen={isReportDialogOpen} 
                    onOpenChange={setIsReportDialogOpen} 
                    reportedUserId={otherUserId || conversationId}
                    reportedContentType={convo?.isGroup ? 'post' : 'profile'}
                />
            )}
        </div>
    )
}

// Sub-components

interface MessageBubbleProps {
    message: Message;
    isOwnMessage: boolean;
    otherUser: UserProfile | null;
    conversationId: string;
}

function MessageBubble({ message, isOwnMessage, otherUser, conversationId }: MessageBubbleProps) {
    const { firestore, user: currentUser } = useFirebase();
    const messageRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (!messageRef.current || !firestore || !currentUser || isOwnMessage) return;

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
    }, [message, firestore, currentUser, isOwnMessage, conversationId]);

    const isRead = isOwnMessage && otherUser && message.readBy?.includes(otherUser.id);
    const sentAt = message.timestamp?.toDate ? format(message.timestamp.toDate(), 'p') : '';

    return (
        <div ref={messageRef} className={cn("flex items-end gap-2", isOwnMessage ? 'justify-end' : '')}>
            {!isOwnMessage && (
                <Avatar className="h-8 w-8 self-end">
                    <AvatarImage src={otherUser?.profilePictureUrl} />
                    <AvatarFallback>{otherUser?.displayName?.charAt(0) || 'U'}</AvatarFallback>
                </Avatar>
            )}
            <div className="max-w-[80%]">
                <div className={cn("rounded-2xl p-3 text-sm shadow-sm", isOwnMessage ? 'bg-primary text-primary-foreground rounded-br-none' : 'bg-muted rounded-bl-none')}>
                    <MediaDisplay message={message} />
                    {message.text && <p className="whitespace-pre-wrap">{message.text}</p>}
                </div>
                 <div className={cn("text-[10px] text-muted-foreground mt-1 flex items-center gap-1", isOwnMessage ? 'justify-end' : '')}>
                    <span>{sentAt}</span>
                    {isOwnMessage && (isRead ? <CheckCheck className="h-3 w-3 text-blue-500" /> : <Check className="h-3 w-3" />)}
                 </div>
            </div>
            {isOwnMessage && (
                <Avatar className="h-8 w-8 self-end">
                    <AvatarImage src={currentUser?.photoURL || undefined} />
                    <AvatarFallback>{currentUser?.displayName?.charAt(0) || 'Me'}</AvatarFallback>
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
            <Button onClick={togglePlayPause} size="icon" variant="ghost" className="h-8 w-8 flex-shrink-0 hover:bg-white/20 rounded-full">
                {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
            </Button>
            <div className="relative flex-1 h-1 bg-white/20 rounded-full overflow-hidden">
                 <div className="absolute h-full bg-white rounded-full transition-all" style={{ width: `${progress}%` }}></div>
            </div>
            <span className="text-[10px] font-mono w-10 text-right">
                {duration > 0 ? formatTime(currentTime) : "00:00"}
            </span>
        </div>
    );
}
