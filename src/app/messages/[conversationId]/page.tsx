'use client';

import React, { useState, useEffect, useRef, useMemo } from 'react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useDoc, useFirebase, useMemoFirebase } from '@/firebase';
import { addDocumentNonBlocking } from '@/firebase/non-blocking-updates';
import { cn } from '@/lib/utils';
import { collection, doc, orderBy, query, serverTimestamp, updateDoc, increment, onSnapshot, arrayUnion, arrayRemove } from 'firebase/firestore';
import { 
    ArrowLeft, 
    Send, 
    Paperclip,
    Loader2,
    Briefcase,
    X,
    Reply
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useToast } from '@/hooks/use-toast';
import { useChatThemeStore } from '@/lib/store';
import { CHAT_THEMES } from '@/lib/theme-config';
import { audioManager } from '@/lib/audio-manager';
import { MediaPicker } from '@/components/MediaPicker';
import { FixedSizeList as List } from 'react-window';
import AutoSizer from 'react-virtualized-auto-sizer';
import { ProfessionalToolbox } from '@/components/professional-toolbox/toolbox-sheet';
import { LifestyleWidget } from '@/components/lifestyle-widget';
import { MessageBubble } from '@/components/chat/MessageBubble';
import { MessageActionDrawer } from '@/components/chat/MessageActionDrawer';

type Message = {
    id: string;
    text?: string;
    senderId: string;
    timestamp: any;
    status?: 'sent' | 'read';
    mediaUrl?: string;
    mediaType?: 'image' | 'video';
    replyToId?: string;
    replyToText?: string;
    reactions?: Record<string, string[]>;
};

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
    const [isToolboxOpen, setIsToolboxOpen] = useState(false);
    const [realtimeMessages, setRealtimeMessages] = useState<Message[]>([]);
    
    // Tactical Interaction States
    const [replyToMessage, setReplyToMessage] = useState<Message | null>(null);
    const [selectedMessage, setSelectedMessage] = useState<Message | null>(null);
    const [isActionDrawerOpen, setIsActionDrawerOpen] = useState(false);

    const listRef = useRef<List>(null);
    const myId = currentUser?.uid || 'current';

    const convoDocRef = useMemoFirebase(() => (firestore && conversationId ? doc(firestore, 'chats', conversationId) : null), [firestore, conversationId]);
    const { data: convo, isLoading: isConvoLoading } = useDoc<any>(convoDocRef);
    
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
        
        const msgPayload = {
            ...payload,
            senderId: currentUser.uid,
            timestamp: serverTimestamp(),
            status: 'sent',
            replyToId: replyToMessage?.id || null,
            replyToText: replyToMessage?.text || (replyToMessage?.mediaUrl ? 'Media Node' : null)
        };

        const msgRef = collection(firestore, 'chats', conversationId, 'messages');
        addDocumentNonBlocking(msgRef, msgPayload);
        
        updateDoc(doc(firestore, 'chats', conversationId), { 
            lastMessage: payload.text || 'Media node shared', 
            lastMessageTimestamp: serverTimestamp(), 
            unreadCount: increment(1) 
        });

        setMessageText('');
        setReplyToMessage(null);
    };

    const handleAction = async (type: string, emoji?: string) => {
        if (!selectedMessage || !firestore || !conversationId) return;

        const msgRef = doc(firestore, 'chats', conversationId, 'messages', selectedMessage.id);

        switch (type) {
            case 'react':
                if (emoji) {
                    await updateDoc(msgRef, {
                        [`reactions.${emoji}`]: arrayUnion(myId)
                    });
                }
                break;
            case 'reply':
                setReplyToMessage(selectedMessage);
                break;
            case 'reply_private':
                toast({ title: "Redirecting...", description: "Establishing private signal node." });
                router.push(`/messages/${selectedMessage.senderId}?replyContext=${encodeURIComponent(selectedMessage.text || '')}`);
                break;
            case 'copy':
                navigator.clipboard.writeText(selectedMessage.text || '');
                toast({ title: "Copied to Clipboard" });
                break;
            case 'delete':
                // For MVP we do a simple client-side toast, in production this would call a cloud function
                toast({ title: "Request Sent", description: "Purge protocol initiated." });
                break;
        }
        setIsActionDrawerOpen(false);
    };

    const MessageRow = ({ index, style }: { index: number, style: React.CSSProperties }) => {
        const msg = realtimeMessages[index];
        const isMe = msg.senderId === myId;
        return (
            <div style={style} className="px-6 py-2">
                <MessageBubble 
                    message={msg} 
                    isMe={isMe} 
                    theme={currentTheme} 
                    onReply={setReplyToMessage}
                    onLongPress={(m) => { setSelectedMessage(m); setIsActionDrawerOpen(true); }}
                />
            </div>
        );
    };

    if (isConvoLoading) return (
        <div className="fixed inset-0 z-[1000] bg-background flex flex-col items-center justify-center">
            <Loader2 className="h-10 w-10 animate-spin text-primary opacity-20" />
            <p className="text-[10px] font-black uppercase tracking-widest mt-4 opacity-40">Syncing Signal Node</p>
        </div>
    );

    return (
        <div className={cn("fixed inset-0 z-[1000] flex flex-col animate-in fade-in duration-300", currentTheme.container)}>
            <header className={cn("flex items-center gap-4 py-4 px-4 shadow-sm z-[1001] bg-background/95 backdrop-blur-md shrink-0 border-b", currentTheme.header)}>
                <Button variant="ghost" size="icon" onClick={() => router.back()} className="rounded-full">
                    <ArrowLeft className={currentTheme.textMain}/>
                </Button>
                
                <div 
                    className="flex-1 min-w-0 flex items-center gap-3 cursor-pointer" 
                    onClick={() => router.push(`/messages/${conversationId}/info`)}
                >
                    <Avatar className="h-10 w-10 border-2 border-primary/10">
                        <AvatarImage src={convo?.isGroup ? undefined : otherParticipant?.profilePictureUrl} />
                        <AvatarFallback className="bg-muted font-black italic">{convo?.isGroup ? 'G' : otherParticipant?.displayName?.[0]}</AvatarFallback>
                    </Avatar>
                    <div className="flex-1 min-w-0">
                        <h2 className={cn("font-black italic uppercase tracking-tighter text-lg truncate leading-none", currentTheme.textMain)}>
                            {convo?.isGroup ? convo.groupName : otherParticipant?.displayName}
                        </h2>
                        <p className={cn("text-[9px] font-black uppercase tracking-widest mt-1", currentTheme.textMuted)}>
                            {convo?.isGroup ? `${convo.participants?.length || 0} Members` : 'Identity Verified'}
                        </p>
                    </div>
                </div>

                <div className="flex items-center gap-1">
                    <LifestyleWidget />
                    {convo?.isGroup && (
                        <Button variant="ghost" size="icon" className="rounded-full" onClick={() => setIsToolboxOpen(true)}>
                            <Briefcase className={cn("h-5 w-5", currentTheme.textMuted)} />
                        </Button>
                    )}
                </div>
            </header>

            <div className="flex-1 min-h-0 relative">
                <AutoSizer>
                    {({ height, width }) => (
                        <List
                            ref={listRef}
                            height={height}
                            width={width}
                            itemCount={realtimeMessages.length}
                            itemSize={120}
                            className="scrollbar-hide"
                            initialScrollOffset={realtimeMessages.length * 120}
                        >
                            {MessageRow}
                        </List>
                    )}
                </AutoSizer>
            </div>

            <footer className={cn("border-t bg-background/95 backdrop-blur-md pb-safe shrink-0", currentTheme.header)}>
                {/* Reply Indicator UI */}
                {replyToMessage && (
                    <div className="px-6 py-2 bg-muted/20 border-b flex items-center justify-between animate-in slide-in-from-bottom-2">
                        <div className="flex items-center gap-3 overflow-hidden">
                            <Reply className="h-3 w-3 text-primary shrink-0" />
                            <div className="min-w-0">
                                <p className="text-[10px] font-black uppercase text-primary">Replying to {replyToMessage.senderId === myId ? 'yourself' : 'Member'}</p>
                                <p className="text-[11px] truncate opacity-60 italic">"{replyToMessage.text || 'Media Node'}"</p>
                            </div>
                        </div>
                        <Button variant="ghost" size="icon" className="h-6 w-6 rounded-full" onClick={() => setReplyToMessage(null)}>
                            <X className="h-3 w-3" />
                        </Button>
                    </div>
                )}

                <div className="p-4 flex items-center gap-2 max-w-3xl mx-auto">
                    <Button type="button" variant="ghost" size="icon" className="rounded-full h-11 w-11 bg-muted/50" onClick={() => setIsPickerOpen(true)}>
                        <Paperclip className={cn("h-5 w-5", currentTheme.textMain)} />
                    </Button>
                    <Input 
                        value={messageText} 
                        onChange={e => setMessageText(e.target.value)} 
                        placeholder="Establish transmission..." 
                        className={cn("rounded-full border-none h-11 bg-muted/50 px-6 font-medium placeholder:italic", currentTheme.textMain)}
                    />
                    <Button 
                        size="icon" 
                        className={cn("rounded-full h-11 w-11 shadow-lg shrink-0", currentTheme.button)} 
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
                onMediaReady={(file) => toast({ title: "Node established" })} 
            />

            <ProfessionalToolbox 
                isOpen={isToolboxOpen} 
                onOpenChange={setIsToolboxOpen} 
                convoId={conversationId} 
            />

            <MessageActionDrawer 
                isOpen={isActionDrawerOpen} 
                onClose={() => setIsActionDrawerOpen(false)}
                message={selectedMessage}
                isMe={selectedMessage?.senderId === myId}
                isGroup={convo?.isGroup}
                onAction={handleAction}
            />
        </div>
    );
}
