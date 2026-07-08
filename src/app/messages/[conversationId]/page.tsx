
'use client';

import React, { useState, useEffect, useRef, useMemo } from 'react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useCollection, useDoc, useFirebase, useMemoFirebase } from '@/firebase';
import { addDocumentNonBlocking } from '@/firebase/non-blocking-updates';
import { cn } from '@/lib/utils';
import { collection, doc, orderBy, query, serverTimestamp, updateDoc, increment } from 'firebase/firestore';
import { format } from 'date-fns';
import { 
    ArrowLeft, 
    Send, 
    X,
    Loader2,
    Settings,
    CheckCheck,
    Check,
    Paperclip,
    Image as ImageIcon,
    Video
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
 * @fileOverview Individual Conversation Node.
 * Re-architected with react-window for infinite message virtualization.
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

    const listRef = useRef<List>(null);
    const myId = currentUser?.uid || 'current';

    const convoDocRef = useMemoFirebase(() => (firestore && conversationId ? doc(firestore, 'chats', conversationId) : null), [firestore, conversationId]);
    const { data: convo, isLoading: isConvoLoading } = useDoc<any>(convoDocRef);
    
    const otherParticipantId = useMemo(() => convo?.participants?.find((p: any) => p !== myId), [convo, myId]);
    const otherParticipant = useMemo(() => convo?.participantDetails?.[otherParticipantId || ''], [convo, otherParticipantId]);

    const messagesQuery = useMemoFirebase(() => {
        if (!firestore || !conversationId) return null;
        return query(collection(firestore, 'chats', conversationId, 'messages'), orderBy('timestamp', 'asc'));
    }, [firestore, conversationId]);
    const { data: allMessages } = useCollection<Message>(messagesQuery);

    useEffect(() => {
        if (listRef.current && allMessages && allMessages.length > 0) {
            listRef.current.scrollToItem(allMessages.length - 1, 'end');
        }
    }, [allMessages?.length]);

    const handleSend = async (payload: Partial<Message>) => {
        if (!firestore || !currentUser || !conversationId) return;
        audioManager.vibrate(30);
        try {
            const msgRef = collection(firestore, 'chats', conversationId, 'messages');
            await addDocumentNonBlocking(msgRef, {
                ...payload,
                senderId: currentUser.uid,
                timestamp: serverTimestamp(),
                status: 'sent'
            });
            await updateDoc(doc(firestore, 'chats', conversationId), { 
                lastMessage: payload.text || (payload.mediaType === 'image' ? 'Sent a photo' : 'Sent a video'), 
                lastMessageSender: currentUser.uid, 
                lastMessageTimestamp: serverTimestamp(), 
                unreadCount: increment(1) 
            });

            if (otherParticipantId) {
                triggerNotification({
                    receiverId: otherParticipantId,
                    title: `Message from ${currentUser.displayName || 'Member'}`,
                    body: payload.text || `Sent a ${payload.mediaType}`,
                    data: { type: 'chat', conversationId }
                });
            }

            setMessageText('');
        } catch (e) { toast({ variant: 'destructive', title: "Signal Cut" }); }
    };

    const handleMediaReady = async (file: File, type: 'image' | 'video') => {
        if (!currentUser) return;
        setIsUploading(true);
        try {
            const url = await uploadMedia(file, currentUser.uid, type, () => {});
            await handleSend({ mediaUrl: url, mediaType: type });
        } catch (err) { 
            toast({ variant: 'destructive', title: "Upload Failed" }); 
        } finally {
            setIsUploading(false);
        }
    };

    const MessageRow = ({ index, style }: { index: number, style: React.CSSProperties }) => {
        const msg = allMessages![index];
        const isMe = msg.senderId === myId;

        return (
            <div style={style} className={cn("px-6 py-2 flex flex-col gap-1", isMe ? "items-end" : "items-start")}>
                <div className={cn("rounded-[1.5rem] p-4 text-sm shadow-sm max-w-[85%]", isMe ? currentTheme.bubbleMe : currentTheme.bubbleThem)}>
                    {msg.mediaUrl && (
                        <div className="mb-2 relative rounded-xl overflow-hidden aspect-square w-full min-w-[120px] border bg-muted">
                            {msg.mediaType === 'video' ? (
                                <video src={msg.mediaUrl} className="w-full h-full object-cover" controls />
                            ) : (
                                <img src={msg.mediaUrl} alt="Shared media" className="w-full h-full object-cover" />
                            )}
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

    if (isConvoLoading) return <div className="h-full flex items-center justify-center bg-background"><Loader2 className="animate-spin text-primary opacity-20" /></div>;

    return (
        <div className={cn("fixed inset-x-0 bottom-0 top-16 container max-w-2xl mx-auto p-0 flex flex-col", currentTheme.container)}>
            <header className={cn("flex items-center gap-4 py-4 sticky top-0 z-50 px-4 shadow-sm", currentTheme.header)}>
                <Button variant="ghost" size="icon" onClick={() => router.back()}><ArrowLeft className={currentTheme.textMain}/></Button>
                <div className="flex-1 min-w-0" onClick={() => router.push(`/messages/${conversationId}/info`)} style={{ cursor: 'pointer' }}>
                    <div className="flex items-center gap-3">
                        <Avatar className="h-9 w-9">
                            <AvatarImage src={convo?.isGroup ? undefined : otherParticipant?.profilePictureUrl} />
                            <AvatarFallback>{convo?.isGroup ? 'G' : otherParticipant?.displayName?.[0]}</AvatarFallback>
                        </Avatar>
                        <h2 className={cn("font-bold text-lg truncate", currentTheme.textMain)}>{convo?.isGroup ? convo.groupName : otherParticipant?.displayName}</h2>
                    </div>
                </div>
                <Button variant="ghost" size="icon" onClick={() => router.push(`/messages/${conversationId}/info`)}><Settings className={cn("h-5 w-5", currentTheme.textMain)} /></Button>
            </header>

            <div className="flex-1 min-h-0">
                <AutoSizer>
                    {({ height, width }) => (
                        <List
                            ref={listRef}
                            height={height}
                            width={width}
                            itemCount={allMessages?.length || 0}
                            itemSize={120} // Approximated high-fidelity message height
                            className="scrollbar-hide"
                        >
                            {MessageRow}
                        </List>
                    )}
                </AutoSizer>
            </div>

            <footer className={cn("border-t bg-background/95 backdrop-blur-md pb-8 transition-all", currentTheme.header)}>
                <div className="p-4 flex items-center gap-2 max-w-3xl mx-auto">
                    <Button 
                        type="button" 
                        variant="ghost" 
                        size="icon" 
                        className="rounded-full h-11 w-11 bg-muted/50" 
                        onClick={() => setIsPickerOpen(true)}
                        disabled={isUploading}
                    >
                        {isUploading ? <Loader2 className="h-4 w-4 animate-spin"/> : <Paperclip className={currentTheme.textMain} />}
                    </Button>
                    <Input 
                        value={messageText} 
                        onChange={e => setMessageText(e.target.value)} 
                        placeholder="Establish transmission..." 
                        className={cn("rounded-full border-none h-11 bg-muted/50", currentTheme.textMain)}
                        disabled={isUploading}
                    />
                    <Button 
                        type="submit" 
                        size="icon" 
                        className={cn("rounded-full h-11 w-11", currentTheme.button)} 
                        onClick={() => messageText.trim() && handleSend({ text: messageText })}
                        disabled={!messageText.trim() || isUploading}
                    >
                        <Send className="h-4 w-4 text-white"/>
                    </Button>
                </div>
            </footer>

            <MediaPicker 
                isOpen={isPickerOpen} 
                onClose={() => setIsPickerOpen(false)} 
                onMediaReady={handleMediaReady} 
                title="Share Media" 
            />
        </div>
    );
}
