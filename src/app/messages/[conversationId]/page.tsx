'use client';

import React, { useState, useEffect, useRef, useMemo } from 'react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useCollection, useDoc, useFirebase, useMemoFirebase } from '@/firebase';
import { addDocumentNonBlocking } from '@/firebase/non-blocking-updates';
import { cn } from '@/lib/utils';
import { collection, doc, orderBy, query, serverTimestamp, updateDoc, increment, onSnapshot } from 'firebase/firestore';
import { format } from 'date-fns';
import { 
    ArrowLeft, 
    Send, 
    Settings,
    CheckCheck,
    Check,
    Paperclip,
    Loader2
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useToast } from '@/hooks/use-toast';
import { useChatThemeStore } from '@/lib/store';
import { CHAT_THEMES } from '@/lib/theme-config';
import { audioManager } from '@/lib/audio-manager';
import { MediaPicker } from '@/components/MediaPicker';
import { uploadMedia } from '@/lib/media-upload';
import { triggerNotification } from '@/lib/notifications';
import { FixedSizeList as List } from 'react-window';
import AutoSizer from 'react-virtualized-auto-sizer';

type Message = {
    id: string;
    text?: string;
    senderId: string;
    timestamp: any;
    status?: 'sent' | 'read';
    mediaUrl?: string;
    mediaType?: 'image' | 'video';
};

/**
 * @fileOverview High-Fidelity Conversation Node.
 * Uses react-window for high-speed archival scrolling. Optimized with ARIA log patterns.
 */
export default function ConversationPage({ params }: { params: Promise<{ conversationId: string }> }) {
    const { conversationId } = React.use(params);
    const router = useRouter();
    const { toast } = useToast();
    const { firestore, user: currentUser } = useFirebase();

    const activeThemeId = useChatThemeStore(state => state.activeThemeId);
    const currentTheme = CHAT_THEMES[activeThemeId] || CHAT_THEMES.default;
    
    const [messageText, setMessageText] = useState('');
    const [isPickerOpen, setIsPickerOpen] = useState(false);
    const [isUploading, setIsUploading] = useState(false);
    const [realtimeMessages, setRealtimeMessages] = useState<Message[]>([]);

    const listRef = useRef<List>(null);
    const myId = currentUser?.uid || 'current';

    const convoDocRef = useMemoFirebase(() => (firestore && conversationId ? doc(firestore, 'chats', conversationId) : null), [firestore, conversationId]);
    const { data: convo } = useDoc<any>(convoDocRef);
    
    const otherParticipantId = useMemo(() => convo?.participants?.find((p: any) => p !== myId), [convo, myId]);
    const otherParticipant = useMemo(() => convo?.participantDetails?.[otherParticipantId || ''], [convo, otherParticipantId]);

    useEffect(() => {
        if (!firestore || !conversationId) return;
        const q = query(collection(firestore, 'chats', conversationId, 'messages'), orderBy('timestamp', 'asc'));
        const unsubscribe = onSnapshot(q, (snap) => {
            const msgs = snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Message));
            setRealtimeMessages(msgs);
            if (listRef.current && msgs.length > 0) {
                listRef.current.scrollToItem(msgs.length - 1, 'end');
            }
        });
        return () => unsubscribe();
    }, [firestore, conversationId]);

    const handleSend = async (payload: Partial<Message>) => {
        if (!firestore || !currentUser || !conversationId) return;
        audioManager.vibrate(30);
        const msgRef = collection(firestore, 'chats', conversationId, 'messages');
        addDocumentNonBlocking(msgRef, {
            ...payload,
            senderId: currentUser.uid,
            timestamp: serverTimestamp(),
            status: 'sent'
        });
        updateDoc(doc(firestore, 'chats', conversationId), { 
            lastMessage: payload.text || 'Media node shared', 
            lastMessageTimestamp: serverTimestamp(), 
            unreadCount: increment(1) 
        });
        setMessageText('');
    };

    const MessageRow = ({ index, style }: { index: number, style: React.CSSProperties }) => {
        const msg = realtimeMessages[index];
        const isMe = msg.senderId === myId;
        return (
            <div style={style} className={cn("px-6 py-2 flex flex-col gap-1", isMe ? "items-end" : "items-start")} role="listitem">
                <div className={cn("rounded-[1.5rem] p-4 text-sm shadow-sm max-w-[85%]", isMe ? currentTheme.bubbleMe : currentTheme.bubbleThem)}>
                    {msg.mediaUrl && (
                        <div className="mb-2 relative rounded-xl overflow-hidden aspect-square w-full min-w-[120px] border bg-muted">
                            <img src={msg.mediaUrl} alt="Media" className="w-full h-full object-cover" />
                        </div>
                    )}
                    {msg.text && <p className="font-medium whitespace-pre-wrap">{msg.text}</p>}
                    <div className="flex justify-end mt-2 opacity-60 text-[8px] font-black uppercase">
                        {msg.timestamp?.toDate ? format(msg.timestamp.toDate(), 'h:mm a') : '...'}
                        {isMe && (msg.status === 'read' ? <CheckCheck className="h-3 w-3 ml-1 text-blue-400" /> : <Check className="h-3 w-3 ml-1" />)}
                    </div>
                </div>
            </div>
        );
    };

    return (
        <div className={cn("fixed inset-x-0 bottom-0 top-16 container max-w-2xl mx-auto p-0 flex flex-col", currentTheme.container)}>
            <header className={cn("flex items-center gap-4 py-4 px-4 shadow-sm z-10", currentTheme.header)}>
                <Button variant="ghost" size="icon" onClick={() => router.back()}><ArrowLeft className={currentTheme.textMain}/></Button>
                <div className="flex-1 min-w-0" onClick={() => router.push(`/messages/${conversationId}/info`)} style={{ cursor: 'pointer' }}>
                    <div className="flex items-center gap-3">
                        <Avatar className="h-9 w-9">
                            <AvatarImage src={convo?.isGroup ? undefined : otherParticipant?.profilePictureUrl} />
                            <AvatarFallback>{otherParticipant?.displayName?.[0]}</AvatarFallback>
                        </Avatar>
                        <h2 className={cn("font-bold text-lg truncate", currentTheme.textMain)}>{convo?.isGroup ? convo.groupName : otherParticipant?.displayName}</h2>
                    </div>
                </div>
            </header>

            <div className="flex-1 min-h-0">
                <AutoSizer>
                    {({ height, width }) => (
                        <List
                            ref={listRef}
                            height={height}
                            width={width}
                            itemCount={realtimeMessages.length}
                            itemSize={120}
                            className="scrollbar-hide"
                            role="log"
                            aria-live="polite"
                            aria-label="Chat messages"
                        >
                            {MessageRow}
                        </List>
                    )}
                </AutoSizer>
            </div>

            <footer className={cn("border-t bg-background/95 backdrop-blur-md pb-8", currentTheme.header)}>
                <div className="p-4 flex items-center gap-2 max-w-3xl mx-auto">
                    <Button type="button" variant="ghost" size="icon" className="rounded-full h-11 w-11 bg-muted/50" onClick={() => setIsPickerOpen(true)}>
                        <Paperclip className={currentTheme.textMain} />
                    </Button>
                    <Input 
                        value={messageText} 
                        onChange={e => setMessageText(e.target.value)} 
                        placeholder="Establish transmission..." 
                        className={cn("rounded-full border-none h-11 bg-muted/50", currentTheme.textMain)}
                    />
                    <Button 
                        size="icon" 
                        className={cn("rounded-full h-11 w-11", currentTheme.button)} 
                        onClick={() => messageText.trim() && handleSend({ text: messageText })}
                        disabled={!messageText.trim() || isUploading}
                    >
                        <Send className="h-4 w-4 text-white"/>
                    </Button>
                </div>
            </footer>
        </div>
    );
}
