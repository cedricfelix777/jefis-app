'use client';

import { useCollection, useFirebase, useMemoFirebase } from "@/firebase";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { collection, query, where, orderBy, serverTimestamp, doc } from "firebase/firestore";
import { 
    MessagesSquare, 
    User as UserIcon, 
    EllipsisVertical, 
    Plus, 
    Shield, 
    Briefcase, 
    Search, 
    Star, 
    Circle, 
    Zap, 
    Image as ImageIcon, 
    Loader2, 
    PhoneMissed, 
    MessageSquarePlus, 
    Phone, 
    Inbox,
    Globe
} from "lucide-react";
import { Link, useRouter } from "@/navigation";
import { useMemo, useState, useEffect, useRef } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { CallHistory } from "@/components/call-history";
import { 
    Card, 
    CardContent, 
    CardHeader, 
    CardTitle, 
    CardDescription, 
    CardFooter 
} from "@/components/ui/card";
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
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { audioManager } from "@/lib/audio-manager";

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
    type?: 'public' | 'private' | 'closed';
    unreadCount?: number;
    isFavorite?: boolean;
    mode?: 'discussion' | 'meeting';
};

/**
 * @fileOverview Messages Hub with internal Hybrid Swipe Engine.
 */
export default function MessagesPage() {
    const { firestore, user } = useFirebase();
    const { toast } = useToast();
    const router = useRouter();
    const [activeTab, setActiveTab] = useState('messages');
    const [searchQuery, setSearchQuery] = useState('');
    const [isCreateGroupOpen, setIsCreateGroupOpen] = useState(false);
    const [isCreatingGroup, setIsCreatingGroup] = useState(false);
    const [newGroupName, setNewGroupName] = useState('');
    
    const touchStartX = useRef<number | null>(null);
    const tabOrder = ['messages', 'groups', 'calls'];

    const handleTouchStart = (e: React.TouchEvent) => {
        touchStartX.current = e.targetTouches[0].clientX;
    };

    const handleTouchEnd = (e: React.TouchEvent) => {
        if (touchStartX.current === null) return;
        const touchEndX = e.changedTouches[0].clientX;
        const diff = touchStartX.current - touchEndX;

        if (Math.abs(diff) > 60) {
            const currentIdx = tabOrder.indexOf(activeTab);
            if (diff > 0 && currentIdx < tabOrder.length - 1) {
                setActiveTab(tabOrder[currentIdx + 1]);
                audioManager.vibrate(15);
            } else if (diff < 0 && currentIdx > 0) {
                setActiveTab(tabOrder[currentIdx - 1]);
                audioManager.vibrate(15);
            }
        }
        touchStartX.current = null;
    };

    const conversationsQuery = useMemoFirebase(() => {
        if (!user || !firestore) return null;
        return query(
            collection(firestore, 'chats'), 
            where('participants', 'array-contains', user.uid), 
            orderBy('lastMessageTimestamp', 'desc')
        );
    }, [firestore, user]);

    const { data: conversations, isLoading } = useCollection<Conversation>(conversationsQuery);

    const filteredChats = useMemo(() => {
        if (!conversations) return [];
        return conversations.filter(c => {
            if (activeTab === 'messages' && c.isGroup) return false;
            if (activeTab === 'groups' && !c.isGroup) return false;
            
            const term = searchQuery.toLowerCase();
            const otherId = c.participants?.find(p => p !== user?.uid) || '';
            const otherName = c.participantDetails?.[otherId]?.displayName || '';
            const name = c.isGroup ? (c.groupName || '') : otherName;
            
            return name.toLowerCase().includes(term) || (c.lastMessage || '').toLowerCase().includes(term);
        });
    }, [conversations, activeTab, searchQuery, user?.uid]);

    return (
        <div 
            className="container max-w-4xl mx-auto py-12 px-4 pb-32 animate-in fade-in duration-500 flex flex-col h-full"
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
        >
            <header className="flex justify-between items-center mb-8 shrink-0">
                <div>
                    <h1 className="text-5xl font-black italic uppercase tracking-tighter text-primary">Archives</h1>
                    <p className="text-muted-foreground text-xs font-bold uppercase tracking-widest mt-1">Ecosystem Communications</p>
                </div>
                {activeTab === 'groups' && (
                    <Button onClick={() => setIsCreateGroupOpen(true)} className="rounded-full h-11 px-6 font-black uppercase italic tracking-tighter gap-2 shadow-lg">
                        <Plus className="h-4 w-4"/> Create Group
                    </Button>
                )}
            </header>

            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full flex-1 flex flex-col">
                <TabsList className="grid w-full grid-cols-3 h-14 p-1 bg-muted/50 rounded-2xl border-none shadow-inner mb-8">
                    <TabsTrigger value="messages" className="rounded-xl font-black uppercase text-[10px] tracking-widest gap-2">
                        <UserIcon className="h-3.5 w-3.5" /> Direct
                    </TabsTrigger>
                    <TabsTrigger value="groups" className="rounded-xl font-black uppercase text-[10px] tracking-widest gap-2">
                        <Briefcase className="h-3.5 w-3.5" /> Groups
                    </TabsTrigger>
                    <TabsTrigger value="calls" className="rounded-xl font-black uppercase text-[10px] tracking-widest gap-2">
                        <Phone className="h-3.5 w-3.5" /> Calls
                    </TabsTrigger>
                </TabsList>

                <div className="flex-1 overflow-y-auto scrollbar-hide">
                    <TabsContent value="messages" className="m-0 space-y-4">
                        <div className="relative group mb-6">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground group-focus-within:text-primary transition-colors"/>
                            <Input 
                                placeholder="Search conversations..." 
                                value={searchQuery} 
                                onChange={e => setSearchQuery(e.target.value)} 
                                className="pl-12 h-14 rounded-2xl bg-muted/30 border-none shadow-inner font-medium"
                            />
                        </div>
                        <div className="grid gap-3 pb-20">
                            {isLoading ? <div className="h-20 w-full bg-muted/20 animate-pulse rounded-2xl" /> : filteredChats.map(c => <ChatLink key={c.id} convo={c} userId={user?.uid || ''}/>)}
                        </div>
                    </TabsContent>

                    <TabsContent value="groups" className="m-0 space-y-4">
                        <div className="relative group mb-6">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground group-focus-within:text-primary transition-colors"/>
                            <Input 
                                placeholder="Search groups..." 
                                value={searchQuery} 
                                onChange={e => setSearchQuery(e.target.value)} 
                                className="pl-12 h-14 rounded-2xl bg-muted/30 border-none shadow-inner font-medium"
                            />
                        </div>
                        <div className="grid gap-3 pb-20">
                            {filteredChats.map(c => <ChatLink key={c.id} convo={c} userId={user?.uid || ''}/>)}
                        </div>
                    </TabsContent>

                    <TabsContent value="calls" className="m-0 pb-20">
                        <CallHistory/>
                    </TabsContent>
                </div>
            </Tabs>
        </div>
    );
}

function ChatLink({ convo, userId }: { convo: Conversation, userId: string }) {
    const otherId = convo.participants?.find(p => p !== userId) || '';
    const details = convo.participantDetails?.[otherId] || {};
    
    return (
        <Link href={`/messages/${convo.id}`} className="block group">
            <Card className="rounded-[1.8rem] border-none shadow-md group-hover:shadow-xl transition-all duration-300 group-hover:-translate-y-0.5 bg-card overflow-hidden">
                <CardContent className="p-5 flex items-center gap-5">
                    <div className="relative">
                        <Avatar className="h-14 w-14 border-2 border-background shadow-lg transition-transform group-hover:scale-105">
                            <AvatarImage src={convo.isGroup ? undefined : details.profilePictureUrl}/>
                            <AvatarFallback className="bg-muted text-sm font-black italic uppercase">{convo.isGroup ? 'G' : (details.displayName?.charAt(0) || 'U')}</AvatarFallback>
                        </Avatar>
                        {convo.mode === 'meeting' && (
                            <div className="absolute -top-1 -right-1 bg-indigo-600 p-1 rounded-full shadow-lg border-2 border-background animate-pulse">
                                <Zap className="h-2.5 w-2.5 text-white fill-current"/>
                            </div>
                        )}
                    </div>
                    <div className="flex-1 min-w-0">
                        <div className="flex justify-between items-start mb-0.5">
                            <h3 className="font-black italic uppercase tracking-tighter text-sm truncate group-hover:text-primary transition-colors">
                                {convo.isGroup ? convo.groupName : details.displayName}
                            </h3>
                            <span className="text-[9px] font-black uppercase opacity-30 tracking-widest whitespace-nowrap ml-2">
                                {convo.lastMessageTimestamp?.toDate ? <RelativeTime date={convo.lastMessageTimestamp.toDate()} /> : 'Now'}
                            </span>
                        </div>
                        <p className="text-xs text-muted-foreground truncate font-medium opacity-80 italic line-clamp-1">
                            {convo.lastMessageSender === userId ? 'You: ' : ''}{convo.lastMessage || 'No transmissions recorded.'}
                        </p>
                    </div>
                    {convo.unreadCount && convo.unreadCount > 0 && (
                        <div className="h-6 w-6 bg-primary rounded-full flex items-center justify-center text-[10px] font-black text-white shadow-xl animate-in zoom-in">
                            {convo.unreadCount}
                        </div>
                    )}
                </CardContent>
            </Card>
        </Link>
    )
}
