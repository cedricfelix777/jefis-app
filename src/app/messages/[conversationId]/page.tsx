
'use client';

import React, { useState, useEffect, useRef, useMemo, type FormEvent } from 'react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useCollection, useDoc, useFirebase, useMemoFirebase } from '@/firebase';
import { addDocumentNonBlocking, updateDocumentNonBlocking, deleteDocumentNonBlocking } from '@/firebase/non-blocking-updates';
import { cn } from '@/lib/utils';
import { collection, doc, orderBy, query, serverTimestamp, where, getDocs, updateDoc, onSnapshot, deleteDoc } from 'firebase/firestore';
import { ref, uploadBytesResumable, getDownloadURL } from 'firebase/storage';
import { format } from 'date-fns';
import { 
    ArrowLeft, 
    Send, 
    Users, 
    Search, 
    LogOut,
    MoreVertical,
    Gamepad2,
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
    Settings2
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

type ConversationData = {
    id: string;
    isGroup?: boolean;
    groupName?: string;
    groupAvatar?: string;
    participants: string[];
    participantDetails?: { [key: string]: { displayName: string, profilePictureUrl?: string } };
};

type ChatTheme = {
    color: string;
    bgPattern: 'none' | 'blueprint' | 'topography' | 'circuit' | 'bubbles';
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
    const [chatTheme, setChatTheme] = useState<ChatTheme>({ color: 'hsl(var(--primary))', bgPattern: 'none' });

    const [isPollOpen, setIsPollOpen] = useState(false);
    const [pollQuestion, setPollQuestion] = useState('');
    const [pollOptions, setPollOptions] = useState(['', '']);
    const [pollMulti, setPollMulti] = useState(false);

    const [isTableOpen, setIsTableOpen] = useState(false);
    const [tableRows, setTableRows] = useState(2);
    const [tableCols, setTableCols] = useState(2);

    const [isContactOpen, setIsContactOpen] = useState(false);
    const [contactSearch, setContactSearch] = useState('');
    const [foundContacts, setFoundContacts] = useState<any[]>([]);

    const [pendingEdit, setPendingEdit] = useState<{msgId: string, cellKey: string, text: string} | null>(null);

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

    const { data: dbConvo, isLoading: isConvoLoading } = useDoc<ConversationData>(convoDocRef);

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

    const otherParticipantId = useMemo(() => convo?.participants?.find(p => p !== myId), [convo, myId]);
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

    useEffect(() => {
        if (!pendingEdit || isDemo) return;
        const timer = setTimeout(() => {
            if (!firestore || !currentUser) return;
            const msgRef = doc(firestore, 'chats', conversationId, 'messages', pendingEdit.msgId);
            updateDoc(msgRef, { [`cells.${pendingEdit.cellKey}`]: { text: pendingEdit.text, lastEditedBy: currentUser.displayName } });
            setPendingEdit(null);
        }, 500);
        return () => clearTimeout(timer);
    }, [pendingEdit, firestore, currentUser, conversationId, isDemo]);

    const handleSend = async (payload: Partial<Message>) => {
        if (isDemo) {
            toast({ title: "Demo Mode", description: "In-chat interactions are disabled for samples." });
            return;
        }
        if (!firestore || !currentUser) return;
        const msgRef = collection(firestore, 'chats', conversationId, 'messages');
        await addDocumentNonBlocking(msgRef, {
            ...payload,
            senderId: currentUser.uid,
            timestamp: serverTimestamp(),
        });
        setMessageText('');
    };

    const handleClearChat = async () => {
        if (isDemo) return toast({ title: "History Cleared", description: "Demo history reset." });
        if (!firestore) return;
        
        setIsClearConfirmOpen(false);
        const msgRef = collection(firestore, 'chats', conversationId, 'messages');
        const snap = await getDocs(msgRef);
        
        // This is a prototype clear - in production you might just mark as 'deletedForUser'
        for (const d of snap.docs) {
            await deleteDoc(d.ref);
        }
        toast({ title: "Chat Cleared", description: "Message history has been reset." });
    };

    const handleBlockUser = () => {
        if (isDemo) return toast({ title: "User Blocked", description: "Demo user will no longer appear." });
        // Block logic here
        toast({ title: "User Blocked", description: `${otherParticipant?.displayName} has been added to your block list.` });
    };

    const handleShareLocation = () => {
        if (!navigator.geolocation) return toast({ variant: 'destructive', title: "GPS Error" });
        navigator.geolocation.getCurrentPosition(async (pos) => {
            const { latitude: lat, longitude: lng } = pos.coords;
            let address = "Unknown Location";
            try {
                const res = await fetch(`https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json`);
                const data = await res.json();
                address = data.display_name;
            } catch (e) {}
            handleSend({ type: 'location', lat, lng, address });
            setIsPlusMenuOpen(false);
        });
    };

    const uploadFile = (file: File, folder: string, type: 'media' | 'document' | 'audio') => {
        if (isDemo) return toast({ title: "Demo Mode", description: "File uploads are disabled." });
        if (!storage || !currentUser) return;
        if (file.size > 25 * 1024 * 1024) return toast({ variant: 'destructive', title: "File too large (Max 25MB)" });

        setIsUploading(true);
        const fileName = `${Date.now()}_${file.name}`;
        const storageRef = ref(storage, `chats/${conversationId}/${folder}/${fileName}`);
        const uploadTask = uploadBytesResumable(storageRef, file);

        uploadTask.on('state_changed', 
            (snap) => setUploadProgress((snap.bytesTransferred / snap.totalBytes) * 100),
            (err) => { setIsUploading(false); toast({ variant: 'destructive', title: "Upload Failed" }); },
            async () => {
                const url = await getDownloadURL(uploadTask.snapshot.ref);
                if (type === 'media') {
                    handleSend({ type: 'media', mediaUrl: url, mediaType: file.type.startsWith('video') ? 'video' : 'image' });
                } else if (type === 'document') {
                    handleSend({ type: 'document', fileName: file.name, fileUrl: url, fileSize: (file.size / 1024 / 1024).toFixed(2) + 'MB', fileType: file.name.split('.').pop() });
                } else {
                    const audio = new Audio(URL.createObjectURL(file));
                    audio.onloadedmetadata = () => {
                        handleSend({ type: 'audio', fileName: file.name, audioUrl: url, duration: audio.duration });
                    };
                }
                setIsUploading(false);
                setIsPlusMenuOpen(false);
            }
        );
    };

    const handleSearchContacts = async (q: string) => {
        setContactSearch(q);
        if (q.length < 2 || !firestore) return;
        const usersRef = collection(firestore, 'users');
        const snap = await getDocs(query(usersRef, where('displayName', '>=', q), where('displayName', '<=', q + '\uf8ff')));
        setFoundContacts(snap.docs.map(d => ({ ...d.data(), id: d.id })));
    };

    const handleCreatePoll = () => {
        if (!pollQuestion.trim() || pollOptions.some(o => !o.trim())) return;
        handleSend({
            type: 'poll',
            question: pollQuestion,
            options: pollOptions.map(o => ({ text: o, votes: 0 })),
            allowMultiple: pollMulti,
            votedBy: {}
        });
        setIsPollOpen(false);
        setPollQuestion('');
        setPollOptions(['', '']);
    };

    const handleCreateTable = () => {
        const cells: any = {};
        for(let r=0; r<tableRows; r++) for(let c=0; c<tableCols; c++) cells[`${r}-${c}`] = { text: '', lastEditedBy: '' };
        handleSend({
            type: 'table',
            rows: tableRows,
            cols: tableCols,
            headers: Array(tableCols).fill('Header'),
            cells
        });
        setIsTableOpen(false);
    };

    const handleVote = async (msg: Message, optIdx: number) => {
        if (isDemo) return;
        if (!currentUser || !firestore) return;
        const votedBy = { ...msg.votedBy };
        const myVotes = votedBy[currentUser.uid] || [];
        
        if (myVotes.includes(optIdx)) return;
        if (!msg.allowMultiple && myVotes.length > 0) return;

        myVotes.push(optIdx);
        votedBy[currentUser.uid] = myVotes;
        
        const newOptions = [...(msg.options || [])];
        newOptions[optIdx].votes += 1;

        const msgRef = doc(firestore, 'chats', conversationId, 'messages', msg.id);
        await updateDoc(msgRef, { options: newOptions, votedBy });
    };

    const bgPatterns = {
        none: 'none',
        blueprint: 'url("https://www.transparenttextures.com/patterns/blueprint.png")',
        topography: 'url("https://www.transparenttextures.com/patterns/topography.png")',
        circuit: 'url("https://www.transparenttextures.com/patterns/circuit-board.png")',
        bubbles: 'url("https://www.transparenttextures.com/patterns/bubbles.png")'
    };

    return (
        <div className="container max-w-2xl mx-auto p-0 flex flex-col h-full bg-background" style={{ backgroundColor: chatTheme.bgPattern !== 'none' ? 'hsl(var(--muted)/0.3)' : undefined }}>
            <header className="flex items-center gap-4 py-4 border-b sticky top-0 z-10 px-4 bg-background/95 backdrop-blur-md">
                <Button variant="ghost" size="icon" onClick={() => router.back()}><ArrowLeft /></Button>
                <div className="flex-1 min-w-0" onClick={() => router.push(`/messages/${conversationId}/info`)} style={{ cursor: 'pointer' }}>
                    <h2 className="font-bold text-lg truncate">
                        {convo?.isGroup ? convo.groupName : otherParticipant?.displayName}
                    </h2>
                    <p className="text-[10px] uppercase font-black text-green-500">
                        {isDemo ? 'Demo Session' : 'Active Now'}
                    </p>
                </div>
                <div className="flex items-center gap-1">
                    <Button variant="ghost" size="icon" onClick={() => setIsSearching(!isSearching)}><Search className="h-5 w-5"/></Button>
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon"><MoreVertical className="h-5 w-5"/></Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-56 rounded-[1.5rem] p-2">
                            <DropdownMenuLabel className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Management</DropdownMenuLabel>
                            <DropdownMenuItem onClick={() => router.push(`/messages/${conversationId}/info`)} className="rounded-xl gap-2">
                                <Settings2 className="h-4 w-4" /> Info & Settings
                            </DropdownMenuItem>
                            {!convo?.isGroup && (
                                <DropdownMenuItem onClick={() => toast({ title: "Start Group", description: `Starting group with ${otherParticipant?.displayName}` })} className="rounded-xl gap-2">
                                    <Users className="h-4 w-4" /> Create Group Together
                                </DropdownMenuItem>
                            )}
                            
                            <DropdownMenuSeparator />
                            <DropdownMenuLabel className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Customization</DropdownMenuLabel>
                            <DropdownMenuItem onClick={() => setIsThemeOpen(true)} className="rounded-xl gap-2">
                                <Palette className="h-4 w-4 text-primary" /> Chat Theme
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => setIsSearching(true)} className="rounded-xl gap-2">
                                <Search className="h-4 w-4" /> Search In Chat
                            </DropdownMenuItem>

                            <DropdownMenuSeparator />
                            <DropdownMenuLabel className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Privacy & Data</DropdownMenuLabel>
                            <DropdownMenuItem onClick={() => setIsClearConfirmOpen(true)} className="rounded-xl gap-2">
                                <Trash2 className="h-4 w-4" /> Clear History
                            </DropdownMenuItem>
                            {!convo?.isGroup && (
                                <>
                                    <DropdownMenuItem onClick={handleBlockUser} className="rounded-xl gap-2 text-destructive">
                                        <UserX className="h-4 w-4" /> Block User
                                    </DropdownMenuItem>
                                    <DropdownMenuItem onClick={() => setIsReportOpen(true)} className="rounded-xl gap-2 text-orange-600">
                                        <Flag className="h-4 w-4" /> Report User
                                    </DropdownMenuItem>
                                </>
                            )}
                            {convo?.isGroup && !isDemo && <DropdownMenuItem className="text-destructive font-bold rounded-xl gap-2"><LogOut className="h-4 w-4" /> Leave Group</DropdownMenuItem>}
                        </DropdownMenuContent>
                    </DropdownMenu>
                </div>
            </header>

            {isSearching && (
                <div className="p-2 border-b bg-muted/30 animate-in slide-in-from-top-2">
                    <div className="relative max-w-md mx-auto">
                         <Input 
                            placeholder="Search in chat..." 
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
                <div 
                    className="absolute inset-0 opacity-10 pointer-events-none" 
                    style={{ backgroundImage: bgPatterns[chatTheme.bgPattern] }}
                />
                <div className="space-y-6 p-4 relative z-0">
                    {isDemo && (
                        <div className="text-center py-8 opacity-40 italic text-sm">
                            No real history for this sample chat.
                        </div>
                    )}
                    {filteredMessages.map(msg => (
                        <div key={msg.id} className={cn("flex flex-col gap-1", msg.senderId === myId ? "items-end" : "items-start")}>
                            <MessageBubble 
                                msg={msg} 
                                isMe={msg.senderId === myId} 
                                themeColor={chatTheme.color}
                                onVote={handleVote} 
                                onCellEdit={(msgId: string, cellKey: string, text: string) => setPendingEdit({ msgId, cellKey, text })} 
                            />
                        </div>
                    ))}
                </div>
            </ScrollArea>

            {isUploading && (
                <div className="p-4 border-t bg-muted/10">
                    <div className="flex items-center justify-between text-xs font-bold uppercase mb-2">
                        <span>Sending File...</span>
                        <span>{Math.round(uploadProgress)}%</span>
                    </div>
                    <Progress value={uploadProgress} className="h-1" />
                </div>
            )}

            <footer className="p-4 border-t bg-background">
                <form onSubmit={e => { e.preventDefault(); if(messageText.trim()) handleSend({ type: 'text', text: messageText }); }} className="flex items-center gap-2">
                    <DropdownMenu open={isPlusMenuOpen} onOpenChange={setIsPlusMenuOpen}>
                        <DropdownMenuTrigger asChild>
                            <Button type="button" variant="ghost" size="icon" className={cn("rounded-full transition-transform", isPlusMenuOpen && "rotate-45")}><Plus /></Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent side="top" align="start" className="grid grid-cols-4 gap-2 p-4 w-[320px] rounded-[2rem]">
                            <AttachmentAction icon={<MapPin/>} label="Location" color="bg-green-500" onClick={handleShareLocation} />
                            <AttachmentAction icon={<ImageIcon/>} label="Media" color="bg-purple-500" onClick={() => fileInputRef.current?.click()} />
                            <AttachmentAction icon={<FileText/>} label="Docs" color="bg-blue-500" onClick={() => docInputRef.current?.click()} />
                            <AttachmentAction icon={<User/>} label="Contact" color="bg-orange-500" onClick={() => setIsContactOpen(true)} />
                            <AttachmentAction icon={<Mic/>} label="Audio" color="bg-red-500" onClick={() => audioInputRef.current?.click()} />
                            <AttachmentAction icon={<BarChart3/>} label="Poll" color="bg-indigo-500" onClick={() => setIsPollOpen(true)} />
                            <AttachmentAction icon={<Grid3X3/>} label="Table" color="bg-slate-700" onClick={() => setIsTableOpen(true)} />
                        </DropdownMenuContent>
                    </DropdownMenu>
                    
                    <Input value={messageText} onChange={e => setMessageText(e.target.value)} placeholder="Type a message..." className="rounded-full border-none h-11 bg-muted/50 focus-visible:ring-1 focus-visible:ring-primary/20" />
                    <Button type="submit" size="icon" className="rounded-full h-11 w-11 shrink-0 shadow-lg" style={{ backgroundColor: chatTheme.color }}><Send className="h-5 w-5 text-white"/></Button>
                </form>
            </footer>

            <input type="file" ref={fileInputRef} className="hidden" accept="image/*,video/*" multiple onChange={e => e.target.files && uploadFile(e.target.files[0], 'media', 'media')} />
            <input type="file" ref={docInputRef} className="hidden" accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt" onChange={e => e.target.files && uploadFile(e.target.files[0], 'documents', 'document')} />
            <input type="file" ref={audioInputRef} className="hidden" accept="audio/*" onChange={e => e.target.files && uploadFile(e.target.files[0], 'audio', 'audio')} />

            {/* Modals */}
            <Dialog open={isThemeOpen} onOpenChange={setIsThemeOpen}>
                <DialogContent className="rounded-[2.5rem]">
                    <DialogHeader><DialogTitle className="text-2xl font-black italic uppercase tracking-tighter">Chat Style</DialogTitle></DialogHeader>
                    <div className="space-y-6 py-4">
                        <div className="space-y-3">
                            <Label className="text-[10px] font-black uppercase tracking-widest opacity-60 ml-1">Accent Color</Label>
                            <div className="flex flex-wrap gap-3">
                                {['#d9480f', '#4f46e5', '#10b981', '#e11d48', '#f59e0b'].map(c => (
                                    <button 
                                        key={c} 
                                        onClick={() => setChatTheme(t => ({...t, color: c}))}
                                        className={cn("h-10 w-10 rounded-full border-4 transition-all", chatTheme.color === c ? "border-black scale-110 shadow-lg" : "border-transparent")}
                                        style={{ backgroundColor: c }}
                                    />
                                ))}
                            </div>
                        </div>
                        <div className="space-y-3">
                            <Label className="text-[10px] font-black uppercase tracking-widest opacity-60 ml-1">Background Pattern</Label>
                            <div className="grid grid-cols-3 gap-2">
                                {Object.keys(bgPatterns).map((p: any) => (
                                    <Button key={p} variant="outline" size="sm" onClick={() => setChatTheme(t => ({...t, bgPattern: p}))} className={cn("rounded-xl h-12 uppercase text-[9px] font-black tracking-tighter", chatTheme.bgPattern === p && "bg-primary/10 border-primary")}>
                                        {p}
                                    </Button>
                                ))}
                            </div>
                        </div>
                    </div>
                    <DialogFooter><Button onClick={() => setIsThemeOpen(false)} className="w-full rounded-xl">Done</Button></DialogFooter>
                </DialogContent>
            </Dialog>

            <Dialog open={isClearConfirmOpen} onOpenChange={setIsClearConfirmOpen}>
                <DialogContent className="rounded-[2rem]">
                    <DialogHeader>
                        <DialogTitle className="text-xl font-black italic uppercase tracking-tighter">Clear Conversation?</DialogTitle>
                        <DropdownMenuSeparator />
                        <DialogDescription>This will delete all messages for you. This action cannot be undone.</DialogDescription>
                    </DialogHeader>
                    <DialogFooter className="gap-2">
                        <Button variant="ghost" onClick={() => setIsClearConfirmOpen(false)} className="rounded-xl flex-1">Cancel</Button>
                        <Button variant="destructive" onClick={handleClearChat} className="rounded-xl flex-1">Clear History</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            <ReportDialog 
                isOpen={isReportOpen} 
                onOpenChange={setIsReportOpen} 
                reportedUserId={otherParticipantId || ''} 
                reportedContentType="profile" 
            />

            <Dialog open={isPollOpen} onOpenChange={setIsPollOpen}>
                <DialogContent>
                    <DialogHeader><DialogTitle>Create Poll</DialogTitle></DialogHeader>
                    <div className="space-y-4 py-4">
                        <Input placeholder="Ask a question..." value={pollQuestion} onChange={e => setPollQuestion(e.target.value)} maxLength={200} />
                        {pollOptions.map((opt, i) => (
                            <div key={i} className="flex gap-2">
                                <Input placeholder={`Option ${i+1}`} value={opt} onChange={e => {
                                    const next = [...pollOptions];
                                    next[i] = e.target.value;
                                    setPollOptions(next);
                                }} />
                                {pollOptions.length > 2 && <Button variant="ghost" size="icon" onClick={() => setPollOptions(pollOptions.filter((_, idx) => idx !== i))}><X/></Button>}
                            </div>
                        ))}
                        {pollOptions.length < 6 && <Button variant="outline" className="w-full" onClick={() => setPollOptions([...pollOptions, ''])}>Add Option</Button>}
                        <div className="flex items-center justify-between">
                            <Label>Allow multiple answers</Label>
                            <Switch checked={pollMulti} onCheckedChange={setPollMulti} />
                        </div>
                    </div>
                    <DialogFooter><Button onClick={handleCreatePoll}>Send Poll</Button></DialogFooter>
                </DialogContent>
            </Dialog>

            <Dialog open={isTableOpen} onOpenChange={setIsTableOpen}>
                <DialogContent>
                    <DialogHeader><DialogTitle>Collaborative Table</DialogTitle></DialogHeader>
                    <div className="grid grid-cols-2 gap-4 py-4">
                        <div className="space-y-2"><Label>Rows (1-4)</Label><Input type="number" min={1} max={4} value={tableRows} onChange={e => setTableRows(parseInt(e.target.value))} /></div>
                        <div className="space-y-2"><Label>Cols (1-4)</Label><Input type="number" min={1} max={4} value={tableCols} onChange={e => setTableCols(parseInt(e.target.value))} /></div>
                    </div>
                    <DialogFooter><Button onClick={handleCreateTable}>Create</Button></DialogFooter>
                </DialogContent>
            </Dialog>

            <Dialog open={isContactOpen} onOpenChange={setIsContactOpen}>
                <DialogContent>
                    <DialogHeader><DialogTitle>Share Contact</DialogTitle></DialogHeader>
                    <div className="space-y-4 py-4">
                        <Input placeholder="Search member name..." value={contactSearch} onChange={e => handleSearchContacts(e.target.value)} />
                        <ScrollArea className="h-64">
                            {foundContacts.map(c => (
                                <div key={c.id} className="flex items-center justify-between p-3 hover:bg-muted rounded-xl cursor-pointer" onClick={() => {
                                    handleSend({ type: 'contact', contactName: c.displayName, contactUserId: c.id, contactAvatar: c.profilePictureUrl, contactPhone: c.phone || 'N/A' });
                                    setIsContactOpen(false);
                                }}>
                                    <div className="flex items-center gap-3">
                                        <Avatar className="h-10 w-10"><AvatarImage src={c.profilePictureUrl}/><AvatarFallback>{c.displayName[0]}</AvatarFallback></Avatar>
                                        <div><p className="font-bold">{c.displayName}</p><p className="text-xs text-muted-foreground">{c.phone || 'No phone set'}</p></div>
                                    </div>
                                    <Check className="h-4 w-4 text-primary opacity-0 group-hover:opacity-100" />
                                </div>
                            ))}
                        </ScrollArea>
                    </div>
                </DialogContent>
            </Dialog>
        </div>
    );
}

function AttachmentAction({ icon, label, color, onClick }: any) {
    return (
        <button onClick={onClick} className="flex flex-col items-center gap-2 group">
            <div className={cn("h-12 w-12 rounded-2xl flex items-center justify-center text-white shadow-md transition-transform group-hover:scale-110", color)}>{icon}</div>
            <span className="text-[10px] font-black uppercase text-muted-foreground">{label}</span>
        </button>
    );
}

function MessageBubble({ msg, isMe, themeColor, onVote, onCellEdit }: any) {
    const time = msg.timestamp?.toDate ? format(msg.timestamp.toDate(), 'h:mm a') : '...';

    const renderContent = () => {
        switch (msg.type) {
            case 'location':
                return (
                    <div className="space-y-2">
                        <div className="relative rounded-lg overflow-hidden border">
                            <img src={`https://static-maps.yandex.ru/1.x/?ll=${msg.lng},${msg.lat}&size=300,150&z=15&l=map`} alt="Map" className="w-full h-auto" />
                            <div className="absolute inset-0 bg-black/5" />
                        </div>
                        <p className="text-xs font-medium">{msg.address}</p>
                        <Button variant="outline" size="sm" className="w-full gap-2 rounded-xl" asChild>
                            <a href={`https://maps.google.com/?q=${msg.lat},${msg.lng}`} target="_blank"><ExternalLink className="h-3 w-3"/> Open in Maps</a>
                        </Button>
                    </div>
                );
            case 'media':
                return msg.mediaType === 'image' ? (
                    <div className="rounded-lg overflow-hidden cursor-zoom-in border" onClick={() => window.open(msg.mediaUrl, '_blank')}>
                        <img src={msg.mediaUrl} alt="Shared media" className="w-full h-auto max-h-96 object-cover" />
                    </div>
                ) : (
                    <video src={msg.mediaUrl} controls className="rounded-lg w-full max-h-96 border" />
                );
            case 'document':
                const colors: any = { pdf: 'text-red-500', xls: 'text-green-600', doc: 'text-blue-500', ppt: 'text-orange-500' };
                return (
                    <div className="flex items-center gap-3 p-2 bg-muted/20 rounded-lg border">
                        <FileText className={cn("h-8 w-8", colors[msg.fileType] || 'text-muted-foreground')} />
                        <div className="flex-1 min-w-0">
                            <p className="text-xs font-bold truncate">{msg.fileName}</p>
                            <p className="text-[10px] opacity-60">{msg.fileSize} • {msg.fileType?.toUpperCase()}</p>
                        </div>
                        <Button variant="ghost" size="icon" asChild><a href={msg.fileUrl} download><Download className="h-4 w-4"/></a></Button>
                    </div>
                );
            case 'contact':
                return (
                    <Card className="border-none shadow-none bg-background/40 p-4 space-y-4">
                        <div className="flex items-center gap-3">
                            <Avatar className="h-12 w-12"><AvatarImage src={msg.contactAvatar}/><AvatarFallback>{msg.contactName[0]}</AvatarFallback></Avatar>
                            <div><p className="font-bold">{msg.contactName}</p><p className="text-xs text-muted-foreground">{msg.contactPhone}</p></div>
                        </div>
                        <div className="flex gap-2">
                            <Button size="sm" className="flex-1 rounded-xl" asChild><Link href={`/messages/${msg.contactUserId}`}>Message</Link></Button>
                            <Button size="sm" variant="outline" className="flex-1 rounded-xl" asChild><Link href={`/profile/${msg.contactUserId}`}>View Profile</Link></Button>
                        </div>
                    </Card>
                );
            case 'audio':
                return (
                    <div className="space-y-2 p-1">
                        <div className="flex items-center gap-2 mb-1">
                            <Mic className="h-3 w-3 text-red-500" />
                            <span className="text-[10px] font-bold truncate max-w-[120px]">{msg.fileName}</span>
                        </div>
                        <audio src={msg.audioUrl} controls className="h-8 w-full" />
                    </div>
                );
            case 'poll':
                const totalVotes = msg.options?.reduce((a: any, b: any) => a + b.votes, 0) || 0;
                return (
                    <div className="space-y-4">
                        <p className="font-black text-lg italic tracking-tight">{msg.question}</p>
                        <div className="space-y-2">
                            {msg.options?.map((opt: any, i: number) => {
                                const pct = totalVotes > 0 ? (opt.votes / totalVotes) * 100 : 0;
                                return (
                                    <div key={i} className="relative">
                                        <Button variant="outline" className="w-full justify-between h-12 rounded-xl relative overflow-hidden group border-muted/50" onClick={() => onVote(msg, i)}>
                                            <div className="absolute left-0 top-0 bottom-0 bg-primary/10 transition-all duration-1000" style={{ width: `${pct}%` }} />
                                            <span className="relative z-10 font-bold">{opt.text}</span>
                                            <span className="relative z-10 font-mono text-[10px] opacity-60">{opt.votes}</span>
                                        </Button>
                                    </div>
                                );
                            })}
                        </div>
                        <p className="text-[10px] font-black uppercase opacity-40 text-center">{totalVotes} Total Votes</p>
                    </div>
                );
            case 'table':
                return (
                    <div className="overflow-x-auto p-1 bg-background/20 rounded-lg">
                        <table className="w-full border-collapse">
                            <thead>
                                <tr>{msg.headers?.map((h: string, i: number) => <th key={i} className="p-2 border bg-muted/40 text-[10px] font-black uppercase text-left">{h}</th>)}</tr>
                            </thead>
                            <tbody>
                                {[...Array(msg.rows)].map((_, r) => (
                                    <tr key={r}>
                                        {[...Array(msg.cols)].map((_, c) => {
                                            const cellKey = `${r}-${c}`;
                                            const cell = msg.cells?.[cellKey];
                                            return (
                                                <td key={c} className="p-0 border group relative">
                                                    <div 
                                                        contentEditable 
                                                        suppressContentEditableWarning
                                                        onInput={(e) => onCellEdit(msg.id, cellKey, e.currentTarget.innerText)}
                                                        className="p-2 min-w-[60px] text-xs focus:bg-primary/5 outline-none whitespace-pre-wrap"
                                                    >
                                                        {cell?.text}
                                                    </div>
                                                    {cell?.lastEditedBy && (
                                                        <div className="absolute bottom-full left-0 bg-black text-white text-[8px] p-1 rounded opacity-0 group-hover:opacity-100 whitespace-nowrap z-50 pointer-events-none">
                                                            Edited by: {cell.lastEditedBy}
                                                        </div>
                                                    )}
                                                </td>
                                            );
                                        })}
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                );
            default:
                return <p className="leading-relaxed whitespace-pre-wrap">{msg.text}</p>;
        }
    };

    return (
        <div 
            className={cn(
                "rounded-2xl p-4 text-sm max-w-[90%] shadow-sm relative transition-all",
                isMe ? "text-primary-foreground rounded-tr-none" : "bg-muted rounded-tl-none",
                (msg.type === 'poll' || msg.type === 'table') && "min-w-[280px]"
            )}
            style={isMe ? { backgroundColor: themeColor } : {}}
        >
            {renderContent()}
            <div className={cn("flex items-center justify-end gap-1 mt-2", isMe ? "text-white/60" : "text-muted-foreground/60")}>
                <span className="text-[9px] font-mono font-black">{time}</span>
            </div>
        </div>
    );
}
