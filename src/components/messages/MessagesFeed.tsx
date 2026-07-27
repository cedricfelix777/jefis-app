'use client';

import { useCollection, useFirebase, useMemoFirebase } from "@/firebase";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { collection, query, where, orderBy, doc } from "firebase/firestore";
import { Users, MessagesSquare, Search, Plus, User as UserIcon } from "lucide-react";
import { Link, useRouter } from "@/navigation";
import { useMemo, useState, useRef } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { RelativeTime } from "@/components/relative-time";

export function MessagesFeed() {
    const { firestore, user } = useFirebase();
    const router = useRouter();
    const [activeTab, setActiveTab] = useState('messages');
    const [searchQuery, setSearchQuery] = useState('');
    
    const touchStartX = useRef<number | null>(null);

    const handleTouchStart = (e: React.TouchEvent) => { touchStartX.current = e.targetTouches[0].clientX; };
    const handleTouchEnd = (e: React.TouchEvent) => {
        if (touchStartX.current === null) return;
        const touchEndX = e.changedTouches[0].clientX;
        const diff = touchStartX.current - touchEndX;
        if (Math.abs(diff) > 60) {
            if (diff > 0 && activeTab === 'messages') setActiveTab('groups');
            else if (diff < 0 && activeTab === 'groups') setActiveTab('messages');
        }
        touchStartX.current = null;
    };

    const convQuery = useMemoFirebase(() => (user && firestore) ? query(collection(firestore, 'chats'), where('participants', 'array-contains', user.uid), orderBy('lastMessageTimestamp', 'desc')) : null, [firestore, user]);
    const { data: conversations, isLoading } = useCollection<any>(convQuery);

    const filteredChats = useMemo(() => {
        if (!conversations) return [];
        return conversations.filter(c => {
            if (activeTab === 'messages' && c.isGroup) return false;
            if (activeTab === 'groups' && !c.isGroup) return false;
            return true;
        });
    }, [conversations, activeTab]);

    return (
        <div className="container max-w-4xl mx-auto py-12 px-4 pb-32 flex flex-col h-full" onTouchStart={handleTouchStart} onTouchEnd={handleTouchEnd}>
            <header className="flex justify-between items-center mb-8 shrink-0">
                <h1 className="text-5xl font-black italic uppercase tracking-tighter text-primary">Archives</h1>
            </header>

            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full flex-1 flex flex-col">
                <TabsList className="grid w-full grid-cols-2 h-14 p-1 bg-muted/50 rounded-2xl mb-8">
                    <TabsTrigger value="messages" className="rounded-xl font-black uppercase text-[10px] tracking-widest gap-2">Direct</TabsTrigger>
                    <TabsTrigger value="groups" className="rounded-xl font-black uppercase text-[10px] tracking-widest gap-2">Groups</TabsTrigger>
                </TabsList>

                <div className="flex-1 overflow-y-auto scrollbar-hide space-y-4">
                    <div className="relative group mb-6">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground"/>
                        <Input placeholder="Search..." value={searchQuery} onChange={e => setSearchQuery(e.target.value)} className="pl-12 h-14 rounded-2xl bg-muted/30 border-none shadow-inner"/>
                    </div>
                    {filteredChats.map(c => (
                        <Link href={`/messages/${c.id}`} key={c.id}>
                            <Card className="rounded-[1.8rem] border-none shadow-md bg-card overflow-hidden mb-2">
                                <CardContent className="p-5 flex items-center gap-5">
                                    <Avatar className="h-14 w-14 border-2 border-background shadow-lg"><AvatarFallback>{c.isGroup ? 'G' : 'U'}</AvatarFallback></Avatar>
                                    <div className="flex-1 min-w-0">
                                        <h3 className="font-black italic uppercase tracking-tighter text-sm truncate">{c.isGroup ? c.groupName : (c.participantDetails?.[Object.keys(c.participantDetails).find(id => id !== user?.uid) || '']?.displayName || 'Member')}</h3>
                                        <p className="text-xs text-muted-foreground truncate italic">{c.lastMessage || 'No transmissions.'}</p>
                                    </div>
                                </CardContent>
                            </Card>
                        </Link>
                    ))}
                </div>
            </Tabs>
        </div>
    );
}