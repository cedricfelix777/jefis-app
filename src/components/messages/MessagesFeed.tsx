'use client';

import { useCollection, useFirebase, useMemoFirebase } from "@/firebase";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { collection, query, where, orderBy, limit, doc, setDoc, serverTimestamp } from "firebase/firestore";
import { 
    Users, 
    MessagesSquare, 
    Search, 
    Plus, 
    User as UserIcon,
    PlusCircle,
    Loader2,
    Zap,
    Briefcase,
    ShieldCheck,
    Phone
} from "lucide-react";
import { Link, useRouter } from "@/navigation";
import { useMemo, useState, useRef, useEffect } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { 
    Dialog, 
    DialogContent, 
    DialogHeader, 
    DialogTitle, 
    DialogTrigger,
    DialogDescription,
    DialogFooter 
} from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { RelativeTime } from "@/components/relative-time";
import { audioManager } from "@/lib/audio-manager";
import { useToast } from "@/hooks/use-toast";
import { CallHistory } from "@/components/call-history";
import Fuse from 'fuse.js';

type Conversation = {
    id: string;
    participants: string[];
    lastMessage: string;
    lastMessageSender: string;
    lastMessageTimestamp: any;
    participantDetails: { [key: string]: { displayName: string, profilePictureUrl?: string } };
    isGroup?: boolean;
    groupName?: string;
    unreadCount?: number;
};

/**
 * @fileOverview High-Fidelity Messages Hub Search Module.
 * Optimized for Direct Messages, Group Chats, and Call Logs.
 * Features typo-tolerant inverted indexing via Fuse.js.
 */
export function MessagesFeed() {
    const { firestore, user } = useFirebase() || {};
    const router = useRouter();
    const { toast } = useToast();
    const [activeTab, setActiveTab] = useState('messages');
    const [searchQuery, setSearchQuery] = useState('');
    const [isCreateOpen, setIsCreateOpen] = useState(false);
    const [isCreating, setIsCreating] = useState(false);
    
    const touchStartX = useRef<number | null>(null);

    const handleTouchStart = (e: React.TouchEvent) => { touchStartX.current = e.targetTouches[0].clientX; };
    const handleTouchEnd = (e: React.TouchEvent) => {
        if (touchStartX.current === null) return;
        const touchEndX = e.changedTouches[0].clientX;
        const diff = touchStartX.current - touchEndX;
        if (Math.abs(diff) > 60) {
            if (diff > 0 && activeTab === 'messages') setActiveTab('groups');
            else if (diff > 0 && activeTab === 'groups') setActiveTab('calls');
            else if (diff < 0 && activeTab === 'calls') setActiveTab('groups');
            else if (diff < 0 && activeTab === 'groups') setActiveTab('messages');
        }
        touchStartX.current = null;
    };

    // ARCHITECT NODE: Strict user-id filtering for active session
    const convQuery = useMemoFirebase(() => (user && firestore) ? query(
        collection(firestore, 'chats'), 
        where('participants', 'array-contains', user.uid), 
        orderBy('lastMessageTimestamp', 'desc'),
        limit(50) // Pagination Node: Limit to 50 for performance
    ) : null, [firestore, user]);
    
    const { data: conversations, isLoading } = useCollection<Conversation>(convQuery);

    // SEARCH NODE: Optimized typo-tolerant local search
    const filteredChats = useMemo(() => {
        if (!conversations) return [];
        
        let tabFiltered = conversations.filter(c => {
            if (activeTab === 'messages') return !c.isGroup;
            if (activeTab === 'groups') return c.isGroup;
            return true;
        });

        if (!searchQuery.trim()) return tabFiltered;

        // INVERTED INDEX CONFIG: Focused strictly on text matches
        const fuse = new Fuse(tabFiltered, {
            keys: [
                'groupName',
                'lastMessage',
                { name: 'participantDetails', getFn: (c) => Object.values(c.participantDetails || {}).map(p => p.displayName) }
            ],
            threshold: 0.4, // Typo tolerance
            ignoreLocation: true // Disable spatial logic for resource efficiency
        });

        return fuse.search(searchQuery).map(r => r.item);
    }, [conversations, activeTab, searchQuery]);

    const handleCreateGroup = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (!user || !firestore) return;

        setIsCreating(true);
        audioManager.vibrate(50);
        const formData = new FormData(e.currentTarget);
        
        try {
            const chatId = Math.random().toString(36).substring(7);
            const chatRef = doc(firestore, 'chats', chatId);
            
            await setDoc(chatRef, {
                id: chatId,
                groupName: formData.get('name'),
                groupType: formData.get('type'),
                type: formData.get('visibility'),
                isGroup: true,
                participants: [user.uid],
                admins: [user.uid],
                participantDetails: {
                    [user.uid]: {
                        displayName: user.displayName || "Member",
                        profilePictureUrl: user.photoURL || ""
                    }
                },
                lastMessage: "Group established 🌿",
                lastMessageSender: user.uid,
                lastMessageTimestamp: serverTimestamp(),
                createdAt: serverTimestamp(),
            });

            toast({ title: "Group Established! 🎙️" });
            router.push(`/messages/${chatId}`);
        } catch (error) {
            toast({ variant: 'destructive', title: "Creation Failed" });
        } finally {
            setIsCreating(false);
            setIsCreateOpen(false);
        }
    };

    return (
        <div 
            className="flex flex-col h-full bg-background" 
            onTouchStart={handleTouchStart} 
            onTouchEnd={handleTouchEnd}
        >
            <header className="sticky top-0 z-20 bg-background/95 backdrop-blur-md px-4 py-6 border-b flex justify-between items-center shadow-sm shrink-0">
                <div className="space-y-1">
                    <h1 className="text-3xl font-black italic uppercase tracking-tighter text-primary">Archives</h1>
                    <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest opacity-60">Communication Node</p>
                </div>

                <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
                    <DialogTrigger asChild>
                        <Button className="rounded-full h-10 px-5 font-black uppercase italic tracking-tighter gap-2 shadow-lg bg-primary text-white transition-transform active:scale-95">
                            <PlusCircle className="h-4 w-4" /> Create
                        </Button>
                    </DialogTrigger>
                    <DialogContent className="rounded-[2.5rem] border-none shadow-2xl p-0 overflow-hidden bg-card max-w-md">
                        <form onSubmit={handleCreateGroup}>
                            <DialogHeader className="bg-primary p-8 text-white text-center space-y-2">
                                <div className="h-12 w-12 rounded-2xl bg-white/20 flex items-center justify-center mx-auto backdrop-blur-md">
                                    <Users className="h-6 w-6" />
                                </div>
                                <DialogTitle className="text-3xl font-black italic uppercase tracking-tighter">Establish Group</DialogTitle>
                                <DialogDescription className="text-white/80 font-medium italic">Define a new community or business node.</DialogDescription>
                            </DialogHeader>
                            <div className="p-8 space-y-6">
                                <div className="space-y-2">
                                    <Label className="text-[10px] font-black uppercase tracking-widest opacity-60 ml-1">Group Name</Label>
                                    <Input name="name" placeholder="e.g. Sales Team Alpha" required className="h-12 rounded-xl border-none bg-muted/40 shadow-inner font-bold" />
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <Label className="text-[10px] font-black uppercase tracking-widest opacity-60 ml-1">Node Type</Label>
                                        <Select name="type" defaultValue="socializing">
                                            <SelectTrigger className="h-12 rounded-xl bg-muted/40 border-none font-bold"><SelectValue placeholder="Select" /></SelectTrigger>
                                            <SelectContent className="rounded-2xl">
                                                <SelectItem value="socializing">Social Hub</SelectItem>
                                                <SelectItem value="professional">Professional</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>
                                    <div className="space-y-2">
                                        <Label className="text-[10px] font-black uppercase tracking-widest opacity-60 ml-1">Audience</Label>
                                        <Select name="visibility" defaultValue="private">
                                            <SelectTrigger className="h-12 rounded-xl bg-muted/40 border-none font-bold"><SelectValue /></SelectTrigger>
                                            <SelectContent className="rounded-2xl">
                                                <SelectItem value="private">Private</SelectItem>
                                                <SelectItem value="public">Public</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>
                                </div>
                            </div>
                            <DialogFooter className="p-8 pt-0">
                                <Button type="submit" disabled={isCreating} className="w-full h-14 rounded-2xl font-black uppercase italic tracking-widest bg-primary shadow-xl">
                                    {isCreating ? <Loader2 className="animate-spin" /> : "Initialize Node"}
                                </Button>
                            </DialogFooter>
                        </form>
                    </DialogContent>
                </Dialog>
            </header>

            <div className="p-4 flex-1">
                <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full h-full flex flex-col">
                    <TabsList className="grid w-full grid-cols-3 h-14 p-1 bg-muted/50 rounded-2xl mb-8 shrink-0">
                        <TabsTrigger value="messages" className="rounded-xl font-black uppercase text-[10px] tracking-widest gap-2">Direct</TabsTrigger>
                        <TabsTrigger value="groups" className="rounded-xl font-black uppercase text-[10px] tracking-widest gap-2">Groups</TabsTrigger>
                        <TabsTrigger value="calls" className="rounded-xl font-black uppercase text-[10px] tracking-widest gap-2">Calls</TabsTrigger>
                    </TabsList>

                    <div className="flex-1">
                        <TabsContent value="messages" className="m-0 space-y-4">
                            <div className="relative group mb-6">
                                <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground group-focus-within:text-primary transition-colors"/>
                                <Input 
                                    placeholder="Search Direct..." 
                                    value={searchQuery} 
                                    onChange={e => setSearchQuery(e.target.value)} 
                                    className="pl-12 h-14 rounded-2xl bg-muted/30 border-none shadow-inner font-bold"
                                />
                            </div>
                            {isLoading ? (
                                <div className="h-20 w-full bg-muted/20 animate-pulse rounded-3xl" />
                            ) : filteredChats.length > 0 ? (
                                filteredChats.map(c => <ChatLink key={c.id} convo={c} userId={user?.uid || ''}/>)
                            ) : (
                                <EmptyMessages state="Direct" />
                            )}
                        </TabsContent>

                        <TabsContent value="groups" className="m-0 space-y-4">
                            <div className="relative group mb-6">
                                <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground group-focus-within:text-primary transition-colors"/>
                                <Input 
                                    placeholder="Search Groups..." 
                                    value={searchQuery} 
                                    onChange={e => setSearchQuery(e.target.value)} 
                                    className="pl-12 h-14 rounded-2xl bg-muted/30 border-none shadow-inner font-bold"
                                />
                            </div>
                            {filteredChats.length > 0 ? (
                                filteredChats.map(c => <ChatLink key={c.id} convo={c} userId={user?.uid || ''}/>)
                            ) : (
                                <EmptyMessages state="Groups" />
                            )}
                        </TabsContent>

                        <TabsContent value="calls" className="m-0 pb-20">
                            <div className="relative group mb-6">
                                <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground group-focus-within:text-primary transition-colors"/>
                                <Input 
                                    placeholder="Search Call Logs..." 
                                    value={searchQuery} 
                                    onChange={e => setSearchQuery(e.target.value)} 
                                    className="pl-12 h-14 rounded-2xl bg-muted/30 border-none shadow-inner font-bold"
                                />
                            </div>
                            <CallHistory searchQuery={searchQuery} />
                        </TabsContent>
                    </div>
                </Tabs>
            </div>
        </div>
    );
}

function ChatLink({ convo, userId }: { convo: Conversation, userId: string }) {
    const otherId = convo.participants?.find(p => p !== userId) || '';
    const details = convo.participantDetails?.[otherId] || {};
    
    return (
        <Link href={`/messages/${convo.id}`} key={convo.id} className="block group">
            <Card className="rounded-[1.8rem] border-none shadow-md group-hover:shadow-xl transition-all duration-300 bg-card overflow-hidden active:scale-[0.98] mb-3">
                <CardContent className="p-5 flex items-center gap-5">
                    <Avatar className="h-14 w-14 border-2 border-primary/5 shadow-sm">
                        <AvatarImage src={convo.isGroup ? undefined : details.profilePictureUrl} />
                        <AvatarFallback className="bg-muted font-black italic">{convo.isGroup ? 'G' : (details.displayName?.[0] || 'U')}</AvatarFallback>
                    </Avatar>
                    <div className="flex-1 min-w-0">
                        <div className="flex justify-between items-start mb-0.5">
                            <h3 className="font-black italic uppercase tracking-tighter text-sm truncate group-hover:text-primary transition-colors">
                                {convo.isGroup ? convo.groupName : details.displayName}
                            </h3>
                            <span className="text-[9px] font-black uppercase opacity-30 tracking-widest whitespace-nowrap ml-2">
                                <RelativeTime date={convo.lastMessageTimestamp} />
                            </span>
                        </div>
                        <p className="text-xs text-muted-foreground truncate font-medium opacity-80 italic line-clamp-1">
                            {convo.lastMessageSender === userId ? 'You: ' : ''}{convo.lastMessage || 'No transmissions.'}
                        </p>
                    </div>
                </CardContent>
            </Card>
        </Link>
    )
}

function EmptyMessages({ state }: { state: string }) {
    return (
        <div className="py-32 text-center bg-muted/10 rounded-[3rem] border-2 border-dashed border-primary/10">
            <MessagesSquare className="h-12 w-12 mx-auto opacity-10 mb-4" />
            <h3 className="text-xl font-black italic uppercase tracking-tighter opacity-30">Archive Empty</h3>
            <p className="text-xs font-medium italic text-muted-foreground mt-2">No {state} signals detected.</p>
        </div>
    );
}
