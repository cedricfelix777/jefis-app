'use client';

import React, { useState, useEffect, useRef, useMemo } from 'react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useCollection, useDoc, useFirebase, useMemoFirebase } from '@/firebase';
import { addDocumentNonBlocking, updateDocumentNonBlocking, deleteDocumentNonBlocking } from '@/firebase/non-blocking-updates';
import { cn } from '@/lib/utils';
import { collection, doc, orderBy, query, serverTimestamp, where, getDocs, updateDoc, deleteDoc } from 'firebase/firestore';
import { ref, uploadBytesResumable, getDownloadURL } from 'firebase/storage';
import { format } from 'date-fns';
import { 
    ArrowLeft, 
    Send, 
    Users, 
    Search, 
    LogOut,
    MoreVertical,
    Plus,
    MapPin,
    ImageIcon,
    FileText,
    Download,
    User,
    BarChart3,
    Grid3X3,
    Mic,
    Loader2,
    X,
    ExternalLink,
    Check,
    Palette,
    UserX,
    Flag,
    Trash2,
    Settings2,
    Smile
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useToast } from '@/hooks/use-toast';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
    DropdownMenuSeparator,
    DropdownMenuLabel,
} from "@/components/ui/dropdown-menu";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogFooter,
    DialogDescription,
} from "@/components/ui/dialog";
import Link from 'next/link';
import { Progress } from '@/components/ui/progress';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { ReportDialog } from '@/components/report-dialog';

type Message = {
    id: string;
    text?: string;
    senderId: string;
    timestamp: any;
    type: 'text' | 'location' | 'media' | 'document' | 'contact' | 'audio' | 'poll' | 'table';
    lat?: number;
    lng?: number;
    address?: string;
    mediaUrl?: string;
    mediaType?: 'image' | 'video';
    fileName?: string;
    fileSize?: string;
    fileType?: string;
    contactName?: string;
    contactPhone?: string;
    contactAvatar?: string;
    contactUserId?: string;
    duration?: number;
    question?: string;
    options?: { text: string; votes: number }[];
    votedBy?: { [uid: string]: number[] };
    allowMultiple?: boolean;
    cols?: number;
    rows?: number;
    headers?: string[];
    cells?: { [key: string]: { text: string; lastEditedBy: string } };
};

export default function ConversationPage({ params }: { params: Promise<{ conversationId: string }> }) {
    const { conversationId } = React.use(params);
    const router = useRouter();
    const { toast } = useToast();
    const { firestore, storage, user: currentUser } = useFirebase();
    
    const [messageText, setMessageText] = useState('');
    const [isSearching, setIsSearching] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [isPlusMenuOpen, setIsPlusMenuOpen] = useState(false);
    const [uploadProgress, setUploadProgress] = useState(0);
    const [isUploading, setIsUploading] = useState(false);
    
    // Feature States
    const [isThemeOpen, setIsThemeOpen] = useState(false);
    const [isReportOpen, setIsReportOpen] = useState(false);
    const [isClearConfirmOpen, setIsClearConfirmOpen] = useState(false);
    const [chatTheme, setChatTheme] = useState({ color: 'hsl(var(--primary))', bgPattern: 'none' });

    const scrollAreaRef = useRef<HTMLDivElement>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const docInputRef = useRef<HTMLInputElement>(null);
    const audioInputRef = useRef<HTMLInputElement>(null);

    const isDemo = conversationId?.startsWith('demo_');
    const myId = currentUser?.uid || 'current';

    const convoDocRef = useMemoFirebase(() => {
        if (!firestore || !conversationId || isDemo) return null;
        return doc(firestore, 'chats', conversationId);
    }, [firestore, conversationId, isDemo]);

    const { data: dbConvo } = useDoc<any>(convoDocRef);

    const convo = useMemo(() => {
        if (isDemo) {
            return {
                id: 'demo_private',
                isGroup: conversationId.includes('group'),
                groupName: 'Sample Group Chat',
                participants: [myId, 'demo_jane'],
                participantDetails: {
                    'demo_jane': { displayName: 'Jane Doe (Demo)', profilePictureUrl: 'https://picsum.photos/seed/jane/200' },
                    [myId]: { displayName: 'You', profilePictureUrl: currentUser?.photoURL || 'https://picsum.photos/seed/me/200' }
                }
            };
        }
        return dbConvo;
    }, [isDemo, dbConvo, conversationId, myId, currentUser]);

    const otherParticipantId = useMemo(() => convo?.participants?.find((p: any) => p !== myId), [convo, myId]);
    const otherParticipant = useMemo(() => convo?.participantDetails?.[otherParticipantId || ''], [convo, otherParticipantId]);

    const messagesQuery = useMemoFirebase(() => {
        if (!firestore || isDemo) return null;
        return query(collection(firestore, 'chats', conversationId, 'messages'), orderBy('timestamp', 'asc'));
    }, [firestore, conversationId, isDemo]);
    
    const { data: allMessages } = useCollection<Message>(messagesQuery);

    const filteredMessages = useMemo(() => {
        if (!searchQuery.trim()) return allMessages || [];
        return allMessages?.filter(m => m.text?.toLowerCase().includes(searchQuery.toLowerCase())) || [];
    }, [allMessages, searchQuery]);

    useEffect(() => {
        if (scrollAreaRef.current) {
            const viewport = scrollAreaRef.current.querySelector('[data-radix-scroll-area-viewport]');
            if (viewport) viewport.scrollTo({ top: viewport.scrollHeight, behavior: 'auto' });
        }
    }, [filteredMessages]);

    const handleSend = async (payload: Partial<Message>) => {
        if (isDemo) return toast({ title: "Demo Session", description: "Interactions restricted." });
        if (!firestore || !currentUser) return;
        const msgRef = collection(firestore, 'chats', conversationId, 'messages');
        await addDocumentNonBlocking(msgRef, {
            ...payload,
            senderId: currentUser.uid,
            timestamp: serverTimestamp(),
        });
        setMessageText('');
    };

    return (
        <div className="container max-w-2xl mx-auto p-0 flex flex-col h-full bg-background relative z-0">
            <header className="flex items-center gap-4 py-4 border-b sticky top-0 z-50 px-4 bg-background/95 backdrop-blur-md">
                <Button variant="ghost" size="icon" onClick={() => router.back()} className="rounded-full"><ArrowLeft /></Button>
                <div className="flex-1 min-w-0" onClick={() => router.push(`/messages/${conversationId}/info`)} style={{ cursor: 'pointer' }}>
                    <h2 className="font-bold text-lg truncate">
                        {convo?.isGroup ? convo.groupName : otherParticipant?.displayName}
                    </h2>
                    <p className="text-[10px] uppercase font-black text-green-500">
                        {isDemo ? 'Demo Mode' : 'Online'}
                    </p>
                </div>
                <div className="flex items-center gap-1">
                    <Button variant="ghost" size="icon" onClick={() => setIsSearching(!isSearching)}><Search className="h-5 w-5"/></Button>
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon"><MoreVertical className="h-5 w-5"/></Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-56 rounded-[1.5rem] p-2">
                            <DropdownMenuLabel className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Settings</DropdownMenuLabel>
                            <DropdownMenuItem onClick={() => router.push(`/messages/${conversationId}/info`)} className="rounded-xl gap-2">
                                <Settings2 className="h-4 w-4" /> Info & Shared Files
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => setIsThemeOpen(true)} className="rounded-xl gap-2">
                                <Palette className="h-4 w-4 text-primary" /> Chat Style
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem onClick={() => setIsClearConfirmOpen(true)} className="rounded-xl gap-2 text-destructive">
                                <Trash2 className="h-4 w-4" /> Clear Chat
                            </DropdownMenuItem>
                            {!convo?.isGroup && (
                                <DropdownMenuItem onClick={() => setIsReportOpen(true)} className="rounded-xl gap-2">
                                    <Flag className="h-4 w-4 text-orange-600" /> Report Member
                                </DropdownMenuItem>
                            )}
                        </DropdownMenuContent>
                    </DropdownMenu>
                </div>
            </header>

            {isSearching && (
                <div className="p-2 border-b bg-muted/30 animate-in slide-in-from-top-2 z-40">
                    <div className="relative max-w-md mx-auto">
                         <Input 
                            placeholder="Search history..." 
                            value={searchQuery} 
                            onChange={e => setSearchQuery(e.target.value)} 
                            className="rounded-full h-10 pl-10 pr-10" 
                            autoFocus 
                        />
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Button variant="ghost" size="icon" className="absolute right-1 top-1/2 -translate-y-1/2 h-8 w-8 rounded-full" onClick={() => { setIsSearching(false); setSearchQuery(''); }}>
                            <X className="h-4 w-4" />
                        </Button>
                    </div>
                </div>
            )}

            <ScrollArea className="flex-1 relative" ref={scrollAreaRef}>
                <div className="space-y-6 p-4">
                    {isDemo && <div className="text-center py-10 opacity-30 italic text-xs">This is a sample conversation. History is simulated.</div>}
                    {filteredMessages.map(msg => (
                        <div key={msg.id} className={cn("flex flex-col gap-1", msg.senderId === myId ? "items-end" : "items-start")}>
                            <div className={cn("rounded-2xl p-4 text-sm max-w-[85%] shadow-sm relative", msg.senderId === myId ? "bg-primary text-white rounded-tr-none" : "bg-muted rounded-tl-none")}>
                                <p className="leading-relaxed whitespace-pre-wrap">{msg.text}</p>
                                <span className="text-[8px] font-black uppercase opacity-60 flex justify-end mt-1">
                                    {msg.timestamp?.toDate ? format(msg.timestamp.toDate(), 'h:mm a') : '...'}
                                </span>
                            </div>
                        </div>
                    ))}
                </div>
            </ScrollArea>

            <footer className="p-4 border-t bg-background sticky bottom-0 z-50">
                <form onSubmit={e => { e.preventDefault(); if(messageText.trim()) handleSend({ type: 'text', text: messageText }); }} className="flex items-center gap-2 max-w-3xl mx-auto">
                    <DropdownMenu open={isPlusMenuOpen} onOpenChange={setIsPlusMenuOpen}>
                        <DropdownMenuTrigger asChild>
                            <Button type="button" variant="ghost" size="icon" className={cn("rounded-full transition-transform h-11 w-11 shrink-0 bg-muted/50", isPlusMenuOpen && "rotate-45")}><Plus /></Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent side="top" align="start" className="grid grid-cols-4 gap-2 p-4 w-[300px] rounded-[2rem] mb-2 shadow-2xl">
                            <AttachmentBtn icon={<ImageIcon/>} label="Media" color="bg-purple-500" />
                            <AttachmentBtn icon={<FileText/>} label="Docs" color="bg-blue-500" />
                            <AttachmentBtn icon={<MapPin/>} label="Map" color="bg-green-500" />
                            <AttachmentBtn icon={<Mic/>} label="Voice" color="bg-red-500" />
                            <AttachmentBtn icon={<User/>} label="Contact" color="bg-orange-500" />
                            <AttachmentBtn icon={<BarChart3/>} label="Poll" color="bg-indigo-500" />
                            <AttachmentBtn icon={<Grid3X3/>} label="Table" color="bg-slate-700" />
                        </DropdownMenuContent>
                    </DropdownMenu>
                    
                    <Input value={messageText} onChange={e => setMessageText(e.target.value)} placeholder="Send a message..." className="rounded-full border-none h-11 bg-muted/50 focus-visible:ring-1" />
                    <Button type="submit" size="icon" className="rounded-full h-11 w-11 shrink-0 shadow-lg" disabled={!messageText.trim()} style={{ backgroundColor: chatTheme.color }}>
                        <Send className="h-5 w-5 text-white"/>
                    </Button>
                </form>
            </footer>

            <Dialog open={isThemeOpen} onOpenChange={setIsThemeOpen}>
                <DialogContent className="rounded-[2.5rem]">
                    <DialogHeader><DialogTitle className="text-2xl font-black italic uppercase tracking-tighter">Chat Style</DialogTitle></DialogHeader>
                    <div className="py-4 space-y-6">
                        <Label className="text-[10px] font-black uppercase tracking-widest opacity-60">Accent Color</Label>
                        <div className="flex flex-wrap gap-4">
                            {['#d9480f', '#4f46e5', '#10b981', '#e11d48'].map(c => (
                                <button key={c} onClick={() => setChatTheme(t => ({...t, color: c}))} className={cn("h-10 w-10 rounded-full border-4", chatTheme.color === c ? "border-black" : "border-transparent")} style={{ backgroundColor: c }} />
                            ))}
                        </div>
                    </div>
                </DialogContent>
            </Dialog>

            <Dialog open={isClearConfirmOpen} onOpenChange={setIsClearConfirmOpen}>
                <DialogContent className="rounded-[2rem]">
                    <DialogHeader><DialogTitle>Clear History?</DialogTitle><DialogDescription>This will remove all messages from this session.</DialogDescription></DialogHeader>
                    <DialogFooter className="gap-2"><Button variant="ghost" onClick={() => setIsClearConfirmOpen(false)}>Cancel</Button><Button variant="destructive">Clear</Button></DialogFooter>
                </DialogContent>
            </Dialog>

            <ReportDialog isOpen={isReportOpen} onOpenChange={setIsReportOpen} reportedUserId={otherParticipantId || ''} reportedContentType="profile" />
        </div>
    );
}

function AttachmentBtn({ icon, label, color }: any) {
    return (
        <button className="flex flex-col items-center gap-2 group p-2 hover:bg-muted rounded-2xl transition-colors">
            <div className={cn("h-12 w-12 rounded-2xl flex items-center justify-center text-white shadow-md transition-transform group-hover:scale-110", color)}>{icon}</div>
            <span className="text-[9px] font-black uppercase text-muted-foreground">{label}</span>
        </button>
    );
}
