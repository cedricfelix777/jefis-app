'use client';

import React, { useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { useFirebase, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, where, orderBy, serverTimestamp, doc, setDoc, limit } from 'firebase/firestore';
import { 
    Radio, 
    Plus, 
    Search, 
    Loader2, 
    Zap, 
    ArrowLeft, 
    Users, 
    Clock, 
    Globe, 
    Lock, 
    ShieldCheck,
    Mic
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { 
    Dialog, 
    DialogContent, 
    DialogHeader, 
    DialogTitle, 
    DialogTrigger,
    DialogDescription,
    DialogFooter 
} from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { audioManager } from '@/lib/audio-manager';
import { cn } from '@/lib/utils';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { formatDistanceToNow } from 'date-fns';
import { Badge } from '@/components/ui/badge';

const TALK_CATEGORIES = ["General", "Tech & Innovation", "Business", "Sports", "Music", "Spirituality", "Health", "Other"];

/**
 * @fileOverview Talk Rooms Hub.
 * Hardened with Production query limit(40) to maintain bandwidth efficiency.
 */
export default function TalkRoomsHub() {
    const { firestore, user } = useFirebase() || {};
    const router = useRouter();
    const { toast } = useToast();
    
    const [searchQuery, setSearchQuery] = useState('');
    const [isCreateOpen, setIsCreateOpen] = useState(false);
    const [isCreating, setIsCreating] = useState(false);

    const roomsQuery = useMemoFirebase(() => {
        if (!firestore) return null;
        return query(
            collection(firestore, 'talkRooms'),
            where('status', '==', 'active'),
            orderBy('createdAt', 'desc'),
            limit(40)
        );
    }, [firestore]);

    const { data: rooms, isLoading } = useCollection<any>(roomsQuery);

    const filteredRooms = useMemo(() => {
        if (!rooms) return [];
        const term = searchQuery.toLowerCase().trim();
        if (!term) return rooms;
        return rooms.filter(r => 
            r.title?.toLowerCase().includes(term) || 
            r.hostName?.toLowerCase().includes(term)
        );
    }, [rooms, searchQuery]);

    const handleCreateRoom = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (!user || !firestore) return router.push('/login');

        setIsCreating(true);
        audioManager.vibrate(50);
        const formData = new FormData(e.currentTarget);
        
        try {
            const roomId = Math.random().toString(36).substring(7);
            const roomRef = doc(firestore, 'talkRooms', roomId);
            
            await setDoc(roomRef, {
                id: roomId,
                title: formData.get('title'),
                category: formData.get('category'),
                visibility: formData.get('visibility'),
                hostId: user.uid,
                hostName: user.displayName || "Member",
                hostAvatar: user.photoURL || "",
                status: 'active',
                listenerCount: 1,
                speakerIds: [user.uid],
                createdAt: serverTimestamp(),
            });

            toast({ title: "Talk Room Deployed! 🎙️✨" });
            router.push(`/talkrooms/${roomId}`);
        } catch (error) {
            toast({ variant: 'destructive', title: "Signal Error" });
        } finally {
            setIsCreating(false);
        }
    };

    return (
        <div className="container max-w-4xl mx-auto py-12 px-4 pb-32 space-y-10 animate-in fade-in duration-500">
            <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                <div className="flex items-center gap-4">
                    <Button variant="ghost" size="icon" onClick={() => router.push('/socialize')} className="rounded-full bg-muted/20">
                        <ArrowLeft className="h-5 w-5" />
                    </Button>
                    <div>
                        <h1 className="text-4xl font-black italic uppercase tracking-tighter text-orange-600 leading-none">Live Talk</h1>
                        <p className="text-sm text-muted-foreground mt-1 font-medium italic">High-fidelity audio transmissions.</p>
                    </div>
                </div>

                <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
                    <DialogTrigger asChild>
                        <Button className="rounded-[1.5rem] h-14 px-8 font-black uppercase italic tracking-widest shadow-xl bg-orange-600 gap-2 active:scale-95 transition-all">
                            <Plus className="h-5 w-5" /> Start talking
                        </Button>
                    </DialogTrigger>
                    <DialogContent className="rounded-[2.5rem] border-none shadow-2xl p-0 overflow-hidden bg-card max-w-md">
                        <form onSubmit={handleCreateRoom}>
                            <DialogHeader className="bg-orange-600 p-8 text-white text-center space-y-2">
                                <Radio className="mx-auto h-12 w-12 mb-2 animate-pulse" />
                                <DialogTitle className="text-3xl font-black italic uppercase tracking-tighter leading-none">Initialize Talk</DialogTitle>
                                <DialogDescription className="text-white/80 font-medium italic">Broadcast your voice to the ecosystem.</DialogDescription>
                            </DialogHeader>
                            <div className="p-8 space-y-6">
                                <div className="space-y-2">
                                    <Label className="text-[10px] font-black uppercase tracking-widest opacity-60 ml-1">Room Heading</Label>
                                    <Input name="title" placeholder="What are we talking about?" required className="h-12 rounded-xl border-none bg-muted/40 shadow-inner font-bold" />
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <Label className="text-[10px] font-black uppercase tracking-widest opacity-60 ml-1">Category</Label>
                                        <Select name="category" defaultValue="General">
                                            <SelectTrigger className="h-12 rounded-xl bg-muted/40 border-none font-bold"><SelectValue /></SelectTrigger>
                                            <SelectContent className="rounded-2xl">
                                                {TALK_CATEGORIES.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                                            </SelectContent>
                                        </Select>
                                    </div>
                                    <div className="space-y-2">
                                        <Label className="text-[10px] font-black uppercase tracking-widest opacity-60 ml-1">Audience</Label>
                                        <Select name="visibility" defaultValue="public">
                                            <SelectTrigger className="h-12 rounded-xl bg-muted/40 border-none font-bold"><SelectValue /></SelectTrigger>
                                            <SelectContent className="rounded-2xl">
                                                <SelectItem value="public">Public</SelectItem>
                                                <SelectItem value="circle">Circle Only</SelectItem>
                                                <SelectItem value="private">Invite Link</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>
                                </div>
                            </div>
                            <DialogFooter className="p-8 pt-0">
                                <Button type="submit" disabled={isCreating} className="w-full h-14 rounded-2xl font-black uppercase italic tracking-widest bg-orange-600 shadow-xl">
                                    {isCreating ? <Loader2 className="animate-spin" /> : "Deploy Signal"}
                                </Button>
                            </DialogFooter>
                        </form>
                    </DialogContent>
                </Dialog>
            </header>

            <div className="relative group">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground group-focus-within:text-orange-600 transition-colors" />
                <Input 
                    placeholder="Search active talks or hosts..." 
                    value={searchQuery}
                    onChange={e => setSearchQuery(e.target.value)}
                    className="h-14 pl-12 rounded-[1.8rem] border-none bg-muted/40 shadow-inner font-bold"
                />
            </div>

            <div className="grid gap-6">
                {isLoading ? (
                    <div className="py-24 flex flex-col items-center justify-center gap-4">
                        <Loader2 className="h-10 w-10 animate-spin text-orange-600" />
                        <p className="text-[10px] font-black uppercase tracking-widest opacity-40">Syncing Frequencies...</p>
                    </div>
                ) : filteredRooms.length > 0 ? (
                    filteredRooms.map(room => (
                        <div key={room.id} className="layout-isolate">
                            <TalkRoomCard room={room} />
                        </div>
                    ))
                ) : (
                    <div className="py-32 text-center bg-muted/20 rounded-[3rem] border-2 border-dashed">
                        <Radio className="h-16 w-16 text-muted-foreground mx-auto opacity-10 mb-4" />
                        <h3 className="text-xl font-black italic uppercase tracking-tighter opacity-40">Airwaves Silent</h3>
                        <p className="text-sm text-muted-foreground font-medium max-w-xs mx-auto px-6">Start a talk room to engage with the community.</p>
                    </div>
                )}
            </div>

            <Card className="rounded-[3rem] bg-slate-950 text-white p-10 border-none shadow-2xl relative overflow-hidden group">
                <div className="absolute top-0 right-0 p-8 opacity-10 rotate-12 transition-transform group-hover:scale-110"><Zap className="h-32 w-32" /></div>
                <div className="relative z-10 max-w-lg space-y-6">
                    <div className="flex items-center gap-3">
                        <ShieldCheck className="h-8 w-8 text-primary" />
                        <h3 className="text-3xl font-black italic uppercase tracking-tighter leading-none">Talk Protocol</h3>
                    </div>
                    <p className="text-indigo-100/70 leading-relaxed font-medium italic">
                        "Live Talk rooms are monitored for community safety. Respect hosts and listeners to maintain your ecosystem reputation node."
                    </p>
                </div>
            </Card>
        </div>
    );
}

function TalkRoomCard({ room }: { room: any }) {
    const router = useRouter();
    return (
        <Card 
            className="rounded-[2.5rem] border-2 border-muted/30 transition-all hover:shadow-2xl hover:-translate-y-1 bg-card cursor-pointer group overflow-hidden"
            onClick={() => router.push(`/talkrooms/${room.id}`)}
        >
            <CardContent className="p-8 flex flex-col md:flex-row items-center justify-between gap-8">
                <div className="flex items-center gap-6 flex-1 min-w-0 w-full">
                    <div className="relative shrink-0">
                        <Avatar className="h-20 w-20 border-4 border-background shadow-xl">
                            <AvatarImage src={room.hostAvatar} className="object-cover" />
                            <AvatarFallback className="bg-orange-500 text-white font-black italic">{room.hostName?.[0]}</AvatarFallback>
                        </Avatar>
                        <div className="absolute -bottom-1 -right-1 bg-orange-600 p-2 rounded-xl shadow-lg border-2 border-background animate-pulse">
                            <Mic className="h-3 w-3 text-white" />
                        </div>
                    </div>
                    <div className="space-y-2 flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                             <Badge variant="outline" className="text-[8px] font-black uppercase border-orange-500/20 text-orange-600 bg-orange-500/5">{room.category}</Badge>
                             <span className="text-[9px] font-black uppercase text-muted-foreground opacity-40 tracking-widest flex items-center gap-1">
                                <Clock className="h-3 w-3"/> {formatDistanceToNow(room.createdAt?.toDate() || new Date())} ago
                             </span>
                        </div>
                        <h3 className="text-2xl font-black italic uppercase tracking-tighter leading-tight truncate group-hover:text-orange-600 transition-colors">{room.title}</h3>
                        <p className="text-xs font-bold text-muted-foreground uppercase opacity-60">Host: {room.hostName}</p>
                    </div>
                </div>

                <div className="flex items-center gap-6 shrink-0 w-full md:w-auto border-t md:border-none pt-6 md:pt-0">
                    <div className="flex flex-col items-center">
                        <p className="text-[9px] font-black uppercase text-muted-foreground tracking-[0.2em] mb-1">Listeners</p>
                        <div className="flex items-center gap-2 bg-muted px-4 py-1.5 rounded-full border">
                            <Users className="h-3.5 w-3.5 text-orange-600" />
                            <span className="font-black italic text-sm">{room.listenerCount}</span>
                        </div>
                    </div>
                    <Button className="flex-1 md:flex-none rounded-xl h-14 px-8 font-black uppercase italic tracking-widest shadow-lg bg-orange-600">Join Room</Button>
                </div>
            </CardContent>
        </Card>
    );
}
