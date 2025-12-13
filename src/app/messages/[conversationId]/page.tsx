
'use client';

import { productRecommendationChatbot } from '@/ai/flows/product-recommendation-chatbot';
import { textToSpeech } from '@/ai/flows/text-to-speech';
import { Chatbot } from '@/components/chatbot';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useCollection, useDoc, useFirebase, useMemoFirebase } from '@/firebase';
import { addDocumentNonBlocking, setDocumentNonBlocking } from '@/firebase/non-blocking-updates';
import { cn } from '@/lib/utils';
import { collection, doc, orderBy, query, serverTimestamp } from 'firebase/firestore';
import { formatDistanceToNow } from 'date-fns';
import { ArrowLeft, Bot, Send, User as UserIcon } from 'lucide-react';
import { useParams, useRouter, notFound } from 'next/navigation';
import { useEffect, useRef, useState, type FormEvent, useMemo } from 'react';

type Message = {
    id: string;
    text: string;
    senderId: string;
    timestamp: any;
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

    if (conversationId === 'estel') {
        return (
             <div className="container max-w-3xl py-8 px-4">
                <Chatbot />
            </div>
        )
    }

    const { firestore, user: currentUser } = useFirebase();
    const [message, setMessage] = useState('');
    const scrollAreaRef = useRef<HTMLDivElement>(null);
    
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
        return collection(firestore, 'messages', conversationId, 'chats');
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
        
        const conversationDocRef = doc(firestore, 'messages', conversationId);

        const newMessage = {
            text: message,
            senderId: currentUser.uid,
            timestamp: serverTimestamp(),
        };

        addDocumentNonBlocking(messagesCollectionRef, newMessage);

        // Update the conversation document with last message info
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

    if (!currentUser) {
        router.push('/login');
        return null;
    }
    
    if (!otherUserId) {
        notFound();
    }


    return (
        <div className="container max-w-2xl mx-auto p-4 flex flex-col h-[calc(100vh-5rem)]">
            <header className="flex items-center gap-4 py-4 border-b">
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
                                    {msg.text}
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
            
            <footer className="py-4">
                <form onSubmit={handleSendMessage} className="flex items-center gap-2">
                    <Input 
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        placeholder="Type a message..."
                        autoComplete="off"
                    />
                    <Button type="submit" size="icon" disabled={!message.trim()}>
                        <Send className="h-4 w-4" />
                    </Button>
                </form>
            </footer>
        </div>
    )
}
