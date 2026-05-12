'use client';

import { useCollection, useFirebase, useMemoFirebase } from "@/firebase";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card, CardContent } from "@/components/ui/card";
import { collection, query, where, orderBy, serverTimestamp, doc } from "firebase/firestore";
import { MessagesSquare, User as UserIcon, EllipsisVertical, Plus, Shield, Briefcase, Search, Star, Circle, Zap, Image as ImageIcon, Loader2 } from "lucide-react";
import Link from "next/link";
import { useMemo, useState, useEffect, useRef } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { CallHistory } from "@/components/call-history";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { cn } from "@/lib/utils";
import { addDocumentNonBlocking } from "@/firebase/non-blocking-updates";
import { useLocalStorage } from "@/hooks/use-local-storage";
import { RelativeTime } from "@/components/relative-time";

type Conversation = {
    id: string;
    participants: string[];
    lastMessage: string;
    lastMessageSender: string;
    lastMessageTimestamp: any;
    participantDetails: { [key: string]: { displayName: string, profilePictureUrl?: string } };
    isGroup?: boolean;
    groupName?: string;
    groupType?: 'socializing' | 'professional';
    unreadCount?: number;
    isFavorite?: boolean;
    mode?: 'discussion' | 'meeting';
};

const DEMO_CONVERSATIONS: Conversation[] = [
    {
        id: 'demo_private',
        participants: ['current', 'demo_jane'],
        lastMessage: 'Check out the new stock list! 📷',
        lastMessageSender: 'demo_jane',
        lastMessageTimestamp: { toDate: () => new Date() },
        participantDetails: {
            'demo_jane': { displayName: 'Jane Doe (Demo)', profilePictureUrl: 'https://picsum.photos/seed/jane/200' },
            'current': { displayName: 'You' }
        },
        unreadCount: 1,
        isFavorite: true
    },
    {
        id: 'demo_tech_group',
        isGroup: true,
        groupName: 'Wholesale Partners Arusha (Demo)',
        groupType: 'professional',
        lastMessage: 'Meeting Mode is now active.',
        lastMessageSender: 'demo_admin',
        lastMessageTimestamp: { toDate: () => new Date() },
        participants: ['current', 'demo_asha', 'demo_brian'],
        participantDetails: { 'current': { displayName: 'You' } },
        mode: 'meeting'
    }
];

export default function MessagesPage() {
    const { firestore, user } = useFirebase();
    const { toast } = useToast();
    const [activeTab, setActiveTab] = useState('messages');
    const [messageFilter, setMessageFilter] = useState<'all' | 'unread' | 'favorite'>('all');
    const [searchQuery, setSearchQuery] = useState('');
    const [isCreateGroupOpen, setIsCreateGroupOpen] = useState(false);
    const [newGroupName, setNewGroupName] = useState('');
    const [newGroupType, setNewGroupType] = useState<'socializing' | 'professional'>('socializing');
    const [headerBg, setHeaderBg] = useLocalStorage('messages-header-bg', 'https://picsum.photos/seed/messages/1200/400');
    const fileInputRef = useRef<HTMLInputElement>(null);

    const conversationsQuery = useMemoFirebase(() => {
        if (!user || !firestore) return null;
        return query(collection(firestore, 'chats'), where('participants', 'array-contains', user.uid), orderBy('lastMessageTimestamp', 'desc'));
    }, [firestore, user]);

    const { data: realConversations, isLoading } = useCollection<Conversation>(conversationsQuery);
    const conversations = useMemo(() => [...(realConversations || []), ...DEMO_CONVERSATIONS], [realConversations]);

    const filteredChats = useMemo(() => {
        return conversations.filter(c => {
            if (activeTab === 'messages' && c.isGroup) return false;
            if (activeTab === 'groups' && !c.isGroup) return false;
            if (messageFilter === 'unread' && !(c.unreadCount && c.unreadCount > 0)) return false;
            if (messageFilter === 'favorite' && !c.isFavorite) return false;
            const term = searchQuery.toLowerCase();
            const name = c.isGroup ? (c.groupName || '') : (c.participantDetails[c.participants?.find(p => p !== user?.uid) || '']?.displayName || '');
            return name.toLowerCase().includes(term) || c.lastMessage.toLowerCase().includes(term);
        });
    }, [conversations, activeTab, messageFilter, searchQuery, user?.uid]);

    const handleCreateGroup = async () => {
        if (!newGroupName.trim() || !user || !firestore) return;
        const res = await addDocumentNonBlocking(collection(firestore, 'chats'), {
            groupName: newGroupName,
            groupType: newGroupType,
            isGroup: true,
            participants: [user.uid],
            adminId: user.uid,
            admins: [user.uid],
            lastMessage: `Group created`,
            lastMessageTimestamp: serverTimestamp(),
            participantDetails: { [user.uid]: { displayName: user.displayName, profilePictureUrl: user.photoURL } }
        });
        if (res) { setIsCreateGroupOpen(false); setNewGroupName(''); toast({ title: "Group Created" }); }
    };

    const handleHeaderBgChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const url = URL.createObjectURL(file);
            setHeaderBg(url);
        }
    };

    return (
        <div className="container max-w-4xl mx-auto py-12 px-4 pb-24">
             <div 
                className="relative h-48 rounded-2xl overflow-hidden mb-8 shadow-xl flex items-end group"
                style={{ backgroundImage: `url(${headerBg})`, backgroundSize: 'cover', backgroundPosition: 'center' }}
            >
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                <div className="relative z-10 p-6 flex justify-between items-center w-full">
                    <h1 className="text-4xl font-headline font-bold text-white">My Messages</h1>
                    <Button 
                        variant="ghost" 
                        size="icon" 
                        className="text-white bg-white/10 backdrop-blur-md opacity-0 group-hover:opacity-100 transition-opacity"
                        onClick={() => fileInputRef.current?.click()}
                    >
                        <ImageIcon className="h-5 w-5" />
                    </Button>
                    <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleHeaderBgChange} />
                </div>
            </div>

            <div className="flex justify-between items-center mb-6">
                <div className="flex gap-2 overflow-x-auto pb-2">
                    {['all', 'unread', 'favorite'].map(f => (
                        <Button key={f} variant={messageFilter === f ? 'default' : 'outline'} size="sm" onClick={() => setMessageFilter(f as any)} className="rounded-full capitalize">
                            {f === 'favorite' && <Star className="mr-1.5 h-3 w-3 fill-current"/>}
                            {f}
                        </Button>
                    ))}
                </div>
                {activeTab === 'groups' && <Button onClick={() => setIsCreateGroupOpen(true)} size="sm"><Plus className="mr-2 h-4 w-4"/>Create Group</Button>}
            </div>

            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
                <TabsList className="grid w-full grid-cols-3">
                    <TabsTrigger value="messages">Chats</TabsTrigger>
                    <TabsTrigger value="groups">Groups</TabsTrigger>
                    <TabsTrigger value="calls">Calls</TabsTrigger>
                </TabsList>

                <TabsContent value="messages" className="mt-4 space-y-4">
                    <SearchInput value={searchQuery} onChange={setSearchQuery}/>
                    <div className="divide-y border rounded-lg bg-card overflow-hidden">
                        {isLoading ? <ChatSkeleton/> : filteredChats.length > 0 ? filteredChats.map(c => <ChatLink key={c.id} convo={c} userId={user?.uid || ''}/>) : <EmptyState icon={<MessagesSquare/>} text="No recent chats."/>}
                    </div>
                </TabsContent>

                <TabsContent value="groups" className="mt-4 space-y-4">
                    <SearchInput value={searchQuery} onChange={setSearchQuery}/>
                    <div className="divide-y border rounded-lg bg-card overflow-hidden">
                        {isLoading ? <ChatSkeleton/> : filteredChats.length > 0 ? filteredChats.map(c => <ChatLink key={c.id} convo={c} userId={user?.uid || ''}/>) : <EmptyState icon={<Shield/>} text="No groups yet."/>}
                    </div>
                </TabsContent>

                <TabsContent value="calls"><Card><CallHistory/></Card></TabsContent>
            </Tabs>

            <Dialog open={isCreateGroupOpen} onOpenChange={setIsCreateGroupOpen}>
                <DialogContent className="rounded-[2rem]">
                    <DialogHeader><DialogTitle>Create Group</DialogTitle></DialogHeader>
                    <div className="space-y-4 py-4">
                        <div className="space-y-2"><Label>Name</Label><Input value={newGroupName} onChange={e => setNewGroupName(e.target.value)} placeholder="Group Name"/></div>
                        <div className="space-y-2"><Label>Type</Label>
                            <RadioGroup value={newGroupType} onValueChange={v => setNewGroupType(v as any)} className="flex gap-4">
                                <div className="flex items-center space-x-2"><RadioGroupItem value="socializing" id="g-social"/><Label htmlFor="g-social">Social</Label></div>
                                <div className="flex items-center space-x-2"><RadioGroupItem value="professional" id="g-prof"/><Label htmlFor="g-prof">Professional</Label></div>
                            </RadioGroup>
                        </div>
                    </div>
                    <DialogFooter><Button onClick={handleCreateGroup} className="rounded-xl w-full">Create</Button></DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}

function ChatLink({ convo, userId }: { convo: Conversation, userId: string }) {
    const [isMounted, setIsMounted] = useState(false);
    useEffect(() => setIsMounted(true), []);

    const otherId = convo.participants?.find(p => p !== userId) || '';
    const details = convo.participantDetails?.[otherId] || {};
    
    return (
        <Link href={`/messages/${convo.id}`} className="block hover:bg-muted/50 p-4 transition-colors">
            <div className="flex items-center gap-4">
                <div className="relative">
                    <Avatar className="h-12 w-12 border shadow-sm">
                        <AvatarImage src={convo.isGroup ? undefined : details.profilePictureUrl}/><AvatarFallback>{convo.isGroup ? <Shield/> : (details.displayName?.charAt(0) || 'U')}</AvatarFallback>
                    </Avatar>
                    {convo.mode === 'meeting' && <span className="absolute -top-1 -right-1 bg-indigo-600 p-1 rounded-full"><Zap className="h-2 w-2 text-white fill-current animate-pulse"/></span>}
                </div>
                <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-start">
                        <h3 className="font-bold text-sm truncate">{convo.isGroup ? convo.groupName : details.displayName}</h3>
                        <span className="text-[10px] text-muted-foreground whitespace-nowrap opacity-60">
                          {isMounted && convo.lastMessageTimestamp?.toDate ? <RelativeTime date={convo.lastMessageTimestamp.toDate()} /> : '...'}
                        </span>
                    </div>
                    <p className="text-xs text-muted-foreground truncate opacity-80 mt-0.5">{convo.lastMessage}</p>
                </div>
                {convo.unreadCount && convo.unreadCount > 0 && (
                    <div className="h-5 w-5 bg-primary rounded-full flex items-center justify-center text-[10px] font-black text-white shadow-lg">
                        {convo.unreadCount}
                    </div>
                )}
            </div>
        </Link>
    )
}

function SearchInput({ value, onChange }: any) {
    return <div className="relative"><Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground"/><Input placeholder="Search messages or people..." value={value} onChange={e => onChange(e.target.value)} className="pl-10 rounded-full bg-muted/50 border-none h-11"/></div>
}

function EmptyState({ icon, text }: { icon: React.ReactNode, text: string }) {
    return <div className="flex flex-col items-center justify-center py-20 text-muted-foreground gap-2"><div className="opacity-10 scale-[2]">{icon}</div><p className="text-sm italic font-medium">{text}</p></div>
}

function ChatSkeleton() {
    return <div className="p-4 space-y-6">{[1,2,3].map(i => <div key={i} className="flex gap-4"><Skeleton className="h-12 w-12 rounded-full"/><div className="flex-1 space-y-2"><Skeleton className="h-4 w-1/4"/><Skeleton className="h-3 w-3/4"/></div></div>)}</div>
}
