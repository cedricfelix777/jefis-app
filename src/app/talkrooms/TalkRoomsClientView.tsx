"use client";

import React, { useState } from 'react';
import { useFirebase, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, orderBy, limit, where, setDoc, doc, serverTimestamp } from 'firebase/firestore';
import { 
    Radio, 
    Plus, 
    Users, 
    Zap, 
    Loader2, 
    ChevronRight, 
    ShieldCheck,
    AlertCircle
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useRouter } from 'next/navigation';
import { 
    Dialog, 
    DialogContent, 
    DialogHeader, 
    DialogTitle, 
    DialogTrigger,
    DialogDescription,
    DialogFooter,
    DialogClose 
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { audioManager } from '@/lib/audio-manager';

/**
 * @fileOverview Talk Rooms Lobby View.
 * Displays active audio broadcasts and provides a creation node for establishing new frequencies.
 */
export default function TalkRoomsClientView() {
    const { firestore, user } = useFirebase() || {};
    const router = useRouter();
    const { toast } = useToast();
    const [isCreateOpen, setIsCreateOpen] = useState(false);
    const [isCreating, setIsCreating] = useState(false);

    // 1. DATA PULSE: Sync with active audio nodes
    const roomsQuery = useMemoFirebase(() => {
        if (!firestore) return null;
        return query(
            collection(firestore, 'talkRooms'),
            where('status', '==', 'active'),
            orderBy('listenerCount', 'desc'),
            limit(12) // PAGINATION NODE: InitialCap limit(12)
        );
    }, [firestore]);

    const { data: rooms, isLoading } = useCollection<any>(roomsQuery);

    const handleCreateRoom = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (!user || !firestore) return router.push('/login');

        setIsCreating(true);
        audioManager.vibrate(50);
        const formData = new FormData(e.currentTarget);
        const roomId = Math.random().toString(36).substring(7);

        try {
            await setDoc(doc(firestore, 'talkRooms', roomId), {
                id: roomId,
                title: formData.get('title'),
                category: formData.get('category') || 'General',
                hostId: user.uid,
                hostName: user.displayName || 'Host',
                hostAvatar: user.photoURL || '',
                listenerCount: 0,
                status: 'active',
                createdAt: serverTimestamp(),
                speakerIds: [user.uid]
            });

            toast({ title: "Frequency Established! 🎙️" });
            router.push(`/talkrooms/${roomId}`);
        } catch (error) {
            toast({ variant: 'destructive', title: "Signal Error" });
        } finally {
            setIsCreating(false);
        }
    };

    return (
        <div className="container max-w-6xl mx-auto py-12 px-4 pb-32 space-y-12 animate-in fade-in duration-500">
            <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                <div className="flex items-center gap-4">
                    <div className="h-14 w-14 rounded-[1.5rem] bg-orange-600/10 flex items-center justify-center text-orange-600 shadow-inner">
                        <Radio className="h-8 w-8" />
                    </div>
                    <div>
                        <h1 className="text-4xl font-black italic uppercase tracking-tighter text-orange-600 leading-none">Live Talk</h1>
                        <p className="text-sm text-muted-foreground mt-1 font-medium italic">High-fidelity audio broadcasts.</p>
                    </div>
                </div>

                <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
                    <DialogTrigger asChild>
                        <Button size="lg" className="rounded-2xl h-14 px-8 font-black uppercase italic shadow-xl bg-orange-600 gap-2 transition-all active:scale-95">
                            <Plus className="h-5 w-5" /> Start Broadcast
                        </Button>
                    </DialogTrigger>
                    <DialogContent className="rounded-[2.5rem] p-8 border-none shadow-2xl bg-card max-w-md">
                        <form onSubmit={handleCreateRoom}>
                            <DialogHeader>
                                <DialogTitle className="text-3xl font-black italic uppercase tracking-tighter text-orange-600">Start Broadcast</DialogTitle>
                                <DialogDescription className="italic">Deploy a new audio frequency to the ecosystem.</DialogDescription>
                            </DialogHeader>
                            <div className="py-8 space-y-6">
                                <div className="space-y-2">
                                    <Label className="text-[10px] font-black uppercase opacity-60 ml-1">Room Headline</Label>
                                    <Input name="title" placeholder="What's the vibe?" required className="h-14 rounded-2xl bg-muted/30 border-none shadow-inner font-bold" />
                                </div>
                                <div className="space-y-2">
                                    <Label className="text-[10px] font-black uppercase opacity-60 ml-1">Category</Label>
                                    <Input name="category" placeholder="e.g. Tech, Business, Life" required className="h-12 rounded-xl" />
                                </div>
                            </div>
                            <DialogFooter>
                                <Button type="submit" disabled={isCreating} className="w-full h-16 rounded-2xl font-black uppercase italic tracking-widest shadow-xl bg-orange-600 text-white">
                                    {isCreating ? <Loader2 className="animate-spin" /> : "Deploy Frequency"}
                                </Button>
                            </DialogFooter>
                        </form>
                    </DialogContent>
                </Dialog>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {isLoading ? (
                    <div className="col-span-full py-24 flex flex-col items-center justify-center gap-4">
                        <Loader2 className="h-10 w-10 animate-spin text-orange-600" />
                        <p className="text-[10px] font-black uppercase tracking-widest opacity-40">Scanning Frequencies...</p>
                    </div>
                ) : rooms && rooms.length > 0 ? (
                    rooms.map(room => (
                        <Card key={room.id} className="rounded-[2.5rem] border-2 border-orange-500/10 hover:border-orange-500/30 transition-all hover:shadow-2xl hover:-translate-y-1 bg-card group overflow-hidden">
                            <CardHeader className="p-8 pb-4">
                                <div className="flex justify-between items-start mb-4">
                                    <Badge variant="secondary" className="bg-orange-500/10 text-orange-600 text-[8px] font-black uppercase italic">{room.category}</Badge>
                                    <div className="bg-red-500 text-white text-[8px] font-black px-2 py-0.5 rounded-full flex items-center gap-1 animate-pulse">
                                        <div className="h-1 w-1 bg-white rounded-full" /> LIVE
                                    </div>
                                </div>
                                <CardTitle className="text-2xl font-black italic uppercase tracking-tighter leading-tight group-hover:text-orange-600 transition-colors line-clamp-2 min-h-[3rem]">
                                    {room.title}
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="px-8 pb-8 space-y-6">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-2">
                                        <Users className="h-4 w-4 text-orange-600/40" />
                                        <span className="text-[10px] font-black uppercase tracking-widest opacity-40">{room.listenerCount || 0} Tuning In</span>
                                    </div>
                                </div>
                                <Button className="w-full h-12 rounded-xl bg-orange-600 font-black uppercase italic tracking-widest shadow-lg transition-all active:scale-95" onClick={() => router.push(`/talkrooms/${room.id}`)}>
                                    Join Node <ChevronRight className="ml-1 h-4 w-4" />
                                </Button>
                            </CardContent>
                        </Card>
                    ))
                ) : (
                    <div className="col-span-full py-32 text-center bg-muted/20 rounded-[3rem] border-2 border-dashed">
                        <AlertCircle className="h-12 w-12 mx-auto opacity-10 mb-4" />
                        <h3 className="text-xl font-black italic uppercase tracking-tighter opacity-30">Airwaves Silent</h3>
                        <p className="text-sm text-muted-foreground font-medium max-w-xs mx-auto mt-2 italic">No active audio nodes detected in the current pulse.</p>
                    </div>
                )}
            </div>

            <footer className="pt-12 border-t border-dashed text-center opacity-20 flex flex-col items-center gap-3">
                <ShieldCheck className="h-8 w-8 text-orange-600" />
                <span className="text-[9px] font-black uppercase tracking-[0.4em]">SFU Optimized Media Transmission</span>
            </footer>
        </div>
    );
}