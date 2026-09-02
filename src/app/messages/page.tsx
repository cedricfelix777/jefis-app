'use client';

import { useCollection, useFirebase, useMemoFirebase } from "@/firebase";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { collection, query, where, orderBy, limit } from "firebase/firestore";
import { 
    User as UserIcon, 
    Search, 
    PlusCircle,
    MessagesSquare,
    Loader2,
    ShieldCheck
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useMemo, useState, useRef } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { CallHistory } from "@/components/call-history";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { RelativeTime } from "@/components/relative-time";
import Link from "next/link";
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
 * @fileOverview High-Fidelity Signal-Style Messages Hub.
 * Layout Protocol:
 * 1. Header (Identity & Create)
 * 2. 3-Tab Switcher (Direct, Groups, Calls)
 * 3. Local Search Node
 * 4. Signal List
 */
export default function MessagesPage() {
    const { firestore, user } = useFirebase() || {};
    const router = useRouter();
    const [activeTab, setActiveTab] = useState('messages');
    const [searchQuery, setSearchQuery] = useState('');
    
    const touchStartX = useRef<number | null>(null);
    const tabOrder = ['messages', 'groups', 'calls'];

    const handleTouchStart = (e: React.TouchEvent) => { touchStartX.current = e.targetTouches[0].clientX; };
    const handleTouchEnd = (e: React.TouchEvent) => {
        if (touchStartX.current === null) return;
        const touchEndX = e.changedTouches[0].clientX;
        const diff = touchStartX.current - touchEndX;
        if (Math.abs(diff) > 60) {
            const currentIdx = tabOrder.indexOf(activeTab);
            if (diff > 0 && currentIdx < tabOrder.length - 1) setActiveTab(tabOrder[currentIdx + 1]);
            else if (diff < 0 && currentIdx > 0) setActiveTab(tabOrder[currentIdx - 1]);
        }
        touchStartX.current = null;
    };

    const conversationsQuery = useMemoFirebase(() => {
        if (!user || !firestore) return null;
        return query(
            collection(firestore, 'chats'), 
            where('participants', 'array-contains', user.uid), 
            orderBy('lastMessageTimestamp', 'desc'),
            limit(50)
        );
    }, [firestore, user]);

    const { data: conversations, isLoading } = useCollection<Conversation>(conversationsQuery);

    const filteredChats = useMemo(() => {
        if (!conversations) return [];
        
        let tabFiltered = conversations.filter(c => {
            if (activeTab === 'messages') return !c.isGroup;
            if (activeTab === 'groups') return c.isGroup;
            return true;
        });

        if (!searchQuery.trim()) return tabFiltered;

        const fuse = new Fuse(tabFiltered, {
            keys: [
                'groupName',
                'lastMessage',
                { name: 'participantDetails', getFn: (c) => Object.values(c.participantDetails || {}).map(p => p.displayName) }
            ],
            threshold: 0.4
        });

        return fuse.search(searchQuery).map(r => r.item);
    }, [conversations, activeTab, searchQuery]);

    return (
        <div 
            className="container max-w-2xl mx-auto py-8 px-4 pb-32 animate-in fade-in duration-500 flex flex-col h-full bg-background"
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
        >
            {/* Header: Focused strictly on Title and Plus trigger */}
            <header className="flex justify-between items-center mb-8 shrink-0">
                <div className="space-y-1">
                    <h1 className="text-4xl font-black italic uppercase tracking-tighter text-primary">Archives</h1>
                    <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest opacity-60">Signal Hub Node</p>
                </div>
                <Button size="icon" variant="ghost" className="h-10 w-10 rounded-full text-primary bg-primary/5 shadow-sm active:scale-90" onClick={() => router.push('/publish')}>
                    <PlusCircle className="h-6 w-6" />
                </Button>
            </header>

            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full flex-1 flex flex-col">
                <TabsList className="grid w-full grid-cols-3 h-14 p-1 bg-muted/50 rounded-[1.5rem] border-none shadow-inner mb-6 shrink-0">
                    <TabsTrigger value="messages" className="rounded-xl font-black uppercase text-[10px] tracking-widest gap-2">Direct</TabsTrigger>
                    <TabsTrigger value="groups" className="rounded-xl font-black uppercase text-[10px] tracking-widest gap-2">Groups</TabsTrigger>
                    <TabsTrigger value="calls" className="rounded-xl font-black uppercase text-[10px] tracking-widest gap-2">Calls</TabsTrigger>
                </TabsList>

                {/* LOCAL SEARCH NODE: Positioned correctly below the tab switcher, not in the global top bar */}
                <div className="relative group mb-6 shrink-0">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground group-focus-within:text-primary transition-colors"/>
                    <Input 
                        placeholder={activeTab === 'calls' ? "Search call history..." : `Search ${activeTab === 'messages' ? 'direct signals' : 'groups'}...`}
                        value={searchQuery} 
                        onChange={e => setSearchQuery(e.target.value)} 
                        className="pl-12 h-14 rounded-2xl bg-muted/40 border-none shadow-inner font-bold placeholder:italic"
                    />
                </div>

                <div className="flex-1 overflow-y-auto scrollbar-hide">
                    <TabsContent value="messages" className="m-0 focus-visible:ring-0">
                        <div className="grid gap-2">
                            {isLoading ? (
                                <div className="h-24 w-full bg-muted/20 animate-pulse rounded-3xl" />
                            ) : filteredChats.length > 0 ? (
                                filteredChats.map(c => <SignalLink key={c.id} convo={c} userId={user?.uid || ''}/>)
                            ) : (
                                <EmptyState label="Direct Signals" />
                            )}
                        </div>
                    </TabsContent>

                    <TabsContent value="groups" className="m-0 focus-visible:ring-0">
                        <div className="grid gap-2">
                            {filteredChats.length > 0 ? (
                                filteredChats.map(c => <SignalLink key={c.id} convo={c} userId={user?.uid || ''}/>)
                            ) : (
                                <EmptyState label="Group Hubs" />
                            )}
                        </div>
                    </TabsContent>

                    <TabsContent value="calls" className="m-0 focus-visible:ring-0">
                        <CallHistory searchQuery={searchQuery} />
                    </TabsContent>
                </div>
            </Tabs>
            
            <div className="mt-8 flex items-center justify-center gap-2 opacity-20 shrink-0">
                <ShieldCheck className="h-4 w-4" />
                <span className="text-[8px] font-black uppercase tracking-[0.4em]">Signal Node v2.5 Secured</span>
            </div>
        </div>
    );
}

function SignalLink({ convo, userId }: { convo: Conversation, userId: string }) {
    const otherId = convo.participants?.find(p => p !== userId) || '';
    const details = convo.participantDetails?.[otherId] || {};
    const unread = convo.unreadCount || 0;
    
    return (
        <Link href={`/messages/${convo.id}`} className="block group">
            <div className="flex items-center gap-5 p-4 transition-all active:bg-muted/50 rounded-[1.5rem] group-hover:bg-muted/30">
                <div className="relative shrink-0">
                    <Avatar className="h-14 w-14 border-2 border-primary/5 shadow-md">
                        <AvatarImage src={convo.isGroup ? undefined : details.profilePictureUrl} className="object-cover" />
                        <AvatarFallback className="bg-muted text-sm font-black italic uppercase">{convo.isGroup ? 'G' : (details.displayName?.charAt(0) || 'U')}</AvatarFallback>
                    </Avatar>
                    {unread > 0 && (
                        <div className="absolute -top-1 -right-1 bg-primary text-white text-[8px] font-black h-5 w-5 rounded-full flex items-center justify-center border-2 border-background animate-pulse shadow-lg">
                            {unread}
                        </div>
                    )}
                </div>
                <div className="flex-1 min-w-0 border-b border-muted/30 pb-4 h-full">
                    <div className="flex justify-between items-start mb-0.5">
                        <h3 className={cn("font-black italic uppercase tracking-tighter text-base truncate", unread > 0 ? "text-foreground" : "text-foreground/80")}>
                            {convo.isGroup ? convo.groupName : details.displayName}
                        </h3>
                        <span className="text-[9px] font-black uppercase opacity-30 tracking-widest whitespace-nowrap ml-2">
                            <RelativeTime date={convo.lastMessageTimestamp} />
                        </span>
                    </div>
                    <p className={cn("text-xs truncate font-medium italic line-clamp-1", unread > 0 ? "text-primary font-bold" : "text-muted-foreground")}>
                        {convo.lastMessageSender === userId ? 'You: ' : ''}{convo.lastMessage || 'Establishing node...'}
                    </p>
                </div>
            </div>
        </Link>
    )
}

function EmptyState({ label }: { label: string }) {
    return (
        <div className="py-32 text-center opacity-20 italic">
            <MessagesSquare className="h-12 w-12 mx-auto mb-4" />
            <p className="text-[10px] font-black uppercase tracking-widest">No {label} detected</p>
        </div>
    );
}
