
'use client';

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useCollection, useDoc, useFirebase, useMemoFirebase } from '@/firebase';
import { addDocumentNonBlocking, setDocumentNonBlocking } from '@/firebase/non-blocking-updates';
import { cn } from '@/lib/utils';
import { collection, doc, orderBy, query, serverTimestamp } from 'firebase/firestore';
import { formatDistanceToNow } from 'date-fns';
import { ArrowLeft, Send, User as UserIcon, Mic, Square, Trash2, Play, Pause, Loader2 } from 'lucide-react';
import { useParams, useRouter, notFound } from 'next/navigation';
import { useEffect, useRef, useState, type FormEvent, useMemo } from 'react';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { useToast } from '@/hooks/use-toast';

type Message = {
    id: string;
    text?: string;
    senderId: string;
    timestamp: any;
    mediaUrl?: string;
    mediaType?: 'audio';
};

type UserProfile = {
    id: string;
    displayName: string;
    profilePictureUrl?: string;
};

export default function ConversationPage() {
    const params = useParams();
    const conversationId = params.conversationId as string;
    const router = useRouter();
    const { toast } = useToast();

    const { firestore, user: currentUser, storage } = useFirebase();
    const [message, setMessage] = useState('');
    const scrollAreaRef = useRef<HTMLDivElement>(null);
    const [isRecording, setIsRecording] = useState(false);
    const [recordingTime, setRecordingTime] = useState(0);
    const [isUploading, setIsUploading] = useState(false);
    const mediaRecorderRef = useRef<MediaRecorder | null>(null);
    const recordingIntervalRef = useRef<NodeJS.Timeout | null>(null);
    
    const otherUserId = useMemo(() => {
        if (!currentUser) return null;
        const participants = conversationId.split('_');
        return participants.find(p => p !== currentUser.uid);
    }, [conversationId, currentUser]);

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

    const { data: messages, isLoading } = useCollection<Message>(messagesQuery);
     useEffect(() => {
        if (scrollAreaRef.current) {
            scrollAreaRef.current.scrollTo({
                top: scrollAreaRef.current.scrollHeight,
                behavior: 'smooth'
            });
        }
    }, [messages]);

    const handleSendMessage = (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (!message.trim() || !currentUser || !messagesCollectionRef || !firestore) return;
        
        const conversationDocRef = doc(firestore, 'chats', conversationId);

        const newMessage = {
            text: message,
            senderId: currentUser.uid,
            timestamp: serverTimestamp(),
        };

        addDocumentNonBlocking(messagesCollectionRef, newMessage);

        setDocumentNonBlocking(conversationDocRef, {
            participants: [currentUser.uid, otherUserId],
            participantDetails: {
                [currentUser.uid]: {
                    displayName: currentUser.displayName,
                    profilePictureUrl: currentUser.photoURL,
                },
                [otherUserId!]: {
                    displayName: otherUser?.displayName,
                    profilePictureUrl: otherUser?.profilePictureUrl,
                }
            },
            lastMessage: message,
            lastMessageSender: currentUser.uid,
            lastMessageTimestamp: serverTimestamp(),
        }, { merge: true });

        setMessage('');
    };

     const startRecording = async () => {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            mediaRecorderRef.current = new MediaRecorder(stream);
            const audioChunks: Blob[] = [];

            mediaRecorderRef.current.ondataavailable = event => {
                audioChunks.push(event.data);
            };

            mediaRecorderRef.current.onstop = async () => {
                const audioBlob = new Blob(audioChunks, { type: 'audio/webm' });
                await sendAudioMessage(audioBlob);
                stream.getTracks().forEach(track => track.stop()); // Stop the microphone access
            };

            mediaRecorderRef.current.start();
            setIsRecording(true);
            setRecordingTime(0);
            recordingIntervalRef.current = setInterval(() => {
                setRecordingTime(prev => prev + 1);
            }, 1000);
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

    const sendAudioMessage = async (audioBlob: Blob) => {
        if (!currentUser || !storage || !firestore || !messagesCollectionRef) return;
        
        setIsUploading(true);

        try {
            const storageRef = ref(storage, `voice-notes/${currentUser.uid}/${Date.now()}.webm`);
            const uploadResult = await uploadBytes(storageRef, audioBlob);
            const downloadUrl = await getDownloadURL(uploadResult.ref);

            const newMessage = {
                senderId: currentUser.uid,
                timestamp: serverTimestamp(),
                mediaUrl: downloadUrl,
                mediaType: 'audio' as const,
            };
            addDocumentNonBlocking(messagesCollectionRef, newMessage);

            const conversationDocRef = doc(firestore, 'chats', conversationId);
            setDocumentNonBlocking(conversationDocRef, {
                participants: [currentUser.uid, otherUserId],
                participantDetails: {
                    [currentUser.uid]: { displayName: currentUser.displayName, profilePictureUrl: currentUser.photoURL },
                    [otherUserId!]: { displayName: otherUser?.displayName, profilePictureUrl: otherUser?.profilePictureUrl }
                },
                lastMessage: 'Voice Message',
                lastMessageSender: currentUser.uid,
                lastMessageTimestamp: serverTimestamp(),
            }, { merge: true });

        } catch (error) {
            console.error("Error uploading voice note:", error);
            toast({ variant: 'destructive', title: 'Upload Failed', description: 'Could not send the voice note.' });
        } finally {
            setIsUploading(false);
        }
    };


    if (!currentUser) {
        router.push('/login');
        return null;
    }
    
    if (!otherUserId) {
        notFound();
    }


    return (
        <div className="container max-w-2xl mx-auto p-0 flex flex-col h-full">
            <header className="flex items-center gap-4 py-4 border-b bg-background sticky top-0 z-10 px-4">
                <Button variant="ghost" size="icon" onClick={() => router.back()}>
                    <ArrowLeft />
                </Button>
                <Avatar>
                    <AvatarImage src={otherUser?.profilePictureUrl} />
                    <AvatarFallback>{otherUser?.displayName?.charAt(0) || 'U'}</AvatarFallback>
                </Avatar>
                <h2 className="font-semibold text-lg">{otherUser?.displayName || 'Chat'}</h2>
            </header>

            <ScrollArea className="flex-1 my-4" ref={scrollAreaRef}>
                <div className="space-y-4 px-4">
                    {isLoading && <p>Loading messages...</p>}
                    {messages?.map(msg => (
                        <div key={msg.id} className={cn("flex items-end gap-2", msg.senderId === currentUser.uid ? 'justify-end' : '')}>
                             {msg.senderId !== currentUser.uid && (
                                <Avatar className="h-8 w-8">
                                    <AvatarImage src={otherUser?.profilePictureUrl} />
                                    <AvatarFallback>{otherUser?.displayName?.charAt(0) || 'U'}</AvatarFallback>
                                </Avatar>
                            )}
                            <div className="max-w-md">
                                <div className={cn("rounded-lg p-3 text-sm", msg.senderId === currentUser.uid ? 'bg-primary text-primary-foreground' : 'bg-muted')}>
                                    {msg.mediaType === 'audio' && msg.mediaUrl ? (
                                        <AudioPlayer src={msg.mediaUrl} />
                                    ) : (
                                        msg.text
                                    )}
                                </div>
                                <p className={cn("text-xs text-muted-foreground mt-1", msg.senderId === currentUser.uid ? 'text-right' : '')}>
                                    {msg.timestamp?.toDate ? formatDistanceToNow(msg.timestamp.toDate(), { addSuffix: true }) : 'sending...'}
                                </p>
                            </div>
                              {msg.senderId === currentUser.uid && (
                                <Avatar className="h-8 w-8">
                                    <AvatarImage src={currentUser.photoURL || undefined} />
                                    <AvatarFallback>{currentUser.displayName?.charAt(0) || 'Me'}</AvatarFallback>
                                </Avatar>
                            )}
                        </div>
                    ))}
                </div>
            </ScrollArea>
            
            <footer className="py-4 sticky bottom-0 bg-background px-4">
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
                    <form onSubmit={handleSendMessage} className="flex items-center gap-2">
                        <Input 
                            value={message}
                            onChange={(e) => setMessage(e.target.value)}
                            placeholder="Type a message..."
                            autoComplete="off"
                            disabled={isUploading}
                        />
                        {message.trim() ? (
                            <Button type="submit" size="icon" disabled={!message.trim() || isUploading}>
                                {isUploading ? <Loader2 className="h-4 w-4 animate-spin"/> : <Send className="h-4 w-4" />}
                            </Button>
                        ) : (
                            <Button type="button" size="icon" onClick={startRecording} disabled={isUploading}>
                                {isUploading ? <Loader2 className="h-4 w-4 animate-spin"/> : <Mic className="h-4 w-4" />}
                            </Button>
                        )}
                    </form>
                )}
            </footer>
        </div>
    )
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
            const setAudioData = () => {
                setDuration(audio.duration);
                setCurrentTime(audio.currentTime);
            };
            const setAudioTime = () => setCurrentTime(audio.currentTime);

            audio.addEventListener('loadeddata', setAudioData);
            audio.addEventListener('timeupdate', setAudioTime);
            audio.addEventListener('ended', () => setIsPlaying(false));

            return () => {
                audio.removeEventListener('loadeddata', setAudioData);
                audio.removeEventListener('timeupdate', setAudioTime);
                audio.removeEventListener('ended', () => setIsPlaying(false));
            };
        }
    }, []);
    
    const progress = duration > 0 ? (currentTime / duration) * 100 : 0;

    return (
        <div className="flex items-center gap-2 w-64">
            <audio ref={audioRef} src={src} preload="metadata"></audio>
            <Button onClick={togglePlayPause} size="icon" variant="ghost" className="h-8 w-8 flex-shrink-0">
                {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
            </Button>
            <div className="flex-1 h-1 bg-white/30 rounded-full">
                 <div className="h-1 bg-white rounded-full" style={{ width: `${progress}%` }}></div>
            </div>
            <span className="text-xs font-mono w-12 text-right">
                {duration > 0 ? new Date(currentTime * 1000).toISOString().substr(14, 5) : "00:00"}
            </span>
        </div>
    );
}


    

    