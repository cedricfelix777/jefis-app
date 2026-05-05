'use client';

import React, { useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { 
    ArrowLeft, 
    Layers, 
    User, 
    Users, 
    Plus, 
    Loader2, 
    Brain,
    Rocket,
    Zap,
    Check,
    Gamepad2
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useFirebase, useCollection, useMemoFirebase } from '@/firebase';
import { doc, setDoc, getDoc, collection, serverTimestamp } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import { Progress } from '@/components/ui/progress';
import { Input } from '@/components/ui/input';

const tiers = [
    { id: 'casual', label: 'Casual', range: [1, 10], color: 'text-green-500', icon: Gamepad2 },
    { id: 'intermediate', label: 'Intermediate', range: [11, 20], color: 'text-amber-500', icon: Brain },
    { id: 'competitive', label: 'Competitive', range: [21, 30], color: 'text-red-500', icon: Rocket },
];

export default function LastCardLobby() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const mode = searchParams.get('mode');
    const [selectedTier, setSelectedTier] = useState<string | null>(null);
    const [joinCode, setJoinCode] = useState('');
    const [isActionInProgress, setIsActionInProgress] = useState(false);
    const { toast } = useToast();
    const { user, firestore } = useFirebase();

    const progressRef = useMemoFirebase(() => {
        if (!user || !firestore) return null;
        return collection(firestore, 'users', user.uid, 'gameProgress', 'lastCard', 'soloLevels');
    }, [user, firestore]);
    const { data: progress } = useCollection<any>(progressRef);
    const completedCount = progress?.length || 0;

    const handleCreateMultiplayer = async () => {
        if (!user || !firestore) return;
        setIsActionInProgress(true);
        const roomCode = Math.floor(100000 + Math.random() * 900000).toString();
        try {
            await setDoc(doc(firestore, 'lastcard_rooms', roomCode), {
                hostId: user.uid,
                hostName: user.displayName || 'Host',
                playersJoined: [user.uid],
                maxPlayers: 4,
                status: 'waiting',
                gameState: {
                    deck: [],
                    discardPile: [],
                    activeDirection: 'clockwise'
                },
                createdAt: serverTimestamp()
            });
            router.push(`/gaming/last-card/${roomCode}`);
        } catch (e) {
            toast({ variant: 'destructive', title: "Failed to create game" });
        } finally {
            setIsActionInProgress(false);
        }
    };

    const handleJoinGame = async () => {
        if (!joinCode || !user || !firestore) return;
        setIsActionInProgress(true);
        const roomRef = doc(firestore, 'lastcard_rooms', joinCode);
        const snap = await getDoc(roomRef);
        if (snap.exists()) {
            const data = snap.data();
            if (data.playersJoined.includes(user.uid)) {
                router.push(`/gaming/last-card/${joinCode}`);
                return;
            }
            if (data.playersJoined.length >= data.maxPlayers) {
                toast({ variant: 'destructive', title: "Room is full" });
                setIsActionInProgress(false);
                return;
            }
            await setDoc(roomRef, {
                playersJoined: [...data.playersJoined, user.uid]
            }, { merge: true });
            router.push(`/gaming/last-card/${joinCode}`);
        } else {
            toast({ variant: 'destructive', title: "Game room not found" });
            setIsActionInProgress(false);
        }
    };

    if (!mode) {
        return (
            <div className="container max-w-4xl mx-auto py-12 px-4 pb-24 text-center space-y-12">
                <Button variant="ghost" onClick={() => router.push('/gaming')} className="mb-4"><ArrowLeft className="mr-2 h-4 w-4" /> Gaming Zone</Button>
                <div className="space-y-4">
                    <h1 className="text-6xl font-black italic uppercase tracking-tighter text-primary">Last Card</h1>
                    <p className="text-muted-foreground uppercase tracking-[0.2em] text-xs font-bold">The Strategic Card Duel</p>
                </div>

                <div className="grid md:grid-cols-2 gap-8">
                    <Card className="hover:shadow-2xl transition-all cursor-pointer group rounded-[2.5rem] border-2 border-transparent hover:border-primary/20 overflow-hidden" onClick={() => router.push('?mode=solo')}>
                        <div className="h-48 bg-primary/5 flex items-center justify-center">
                            <User className="h-20 w-20 text-primary transition-transform group-hover:scale-110" />
                        </div>
                        <CardHeader>
                            <CardTitle className="text-2xl font-black uppercase italic tracking-tighter">Solo vs AI</CardTitle>
                            <CardDescription>Practice against 3 intelligent bots across 30 levels.</CardDescription>
                        </CardHeader>
                    </Card>

                    <Card className="hover:shadow-2xl transition-all cursor-pointer group rounded-[2.5rem] border-2 border-transparent hover:border-emerald-500/20 overflow-hidden" onClick={() => router.push('?mode=multiplayer')}>
                        <div className="h-48 bg-emerald-500/5 flex items-center justify-center">
                            <Users className="h-20 w-20 text-emerald-500 transition-transform group-hover:scale-110" />
                        </div>
                        <CardHeader>
                            <CardTitle className="text-2xl font-black uppercase italic tracking-tighter">Play with Friends</CardTitle>
                            <CardDescription>Live real-time matches for up to 4 players.</CardDescription>
                        </CardHeader>
                    </Card>
                </div>
            </div>
        );
    }

    if (mode === 'solo') {
        if (!selectedTier) {
            return (
                <div className="container max-w-2xl mx-auto py-12 px-4 pb-24 space-y-8 text-center">
                    <Button variant="ghost" onClick={() => router.push('?')}><ArrowLeft className="mr-2 h-4 w-4" /> Mode Selection</Button>
                    <div className="space-y-4">
                        <h2 className="text-4xl font-black uppercase italic tracking-tighter">Difficulty Tiers</h2>
                        <Progress value={(completedCount / 30) * 100} className="h-2" />
                        <p className="text-xs font-bold uppercase opacity-60">{completedCount} / 30 Levels Mastered</p>
                    </div>

                    <div className="grid gap-4">
                        {tiers.map((tier) => (
                            <Button 
                                key={tier.id}
                                variant="outline" 
                                className={cn("h-24 rounded-3xl border-2 flex items-center justify-between px-8 text-xl font-black uppercase italic tracking-tighter", tier.color)}
                                onClick={() => setSelectedTier(tier.id)}
                            >
                                <div className="flex items-center gap-4">
                                    <tier.icon className="h-8 w-8" />
                                    <span>{tier.label}</span>
                                </div>
                                <span className="text-xs opacity-60">Lvl {tier.range[0]}-{tier.range[1]}</span>
                            </Button>
                        ))}
                    </div>
                </div>
            );
        }

        const currentTier = tiers.find(t => t.id === selectedTier)!;
        const levels = Array.from({ length: 10 }, (_, i) => currentTier.range[0] + i);

        return (
            <div className="container max-w-4xl mx-auto py-12 px-4 pb-24 space-y-8">
                <Button variant="ghost" onClick={() => setSelectedTier(null)}><ArrowLeft className="mr-2 h-4 w-4" /> Tiers</Button>
                <div className="text-center">
                    <h2 className={cn("text-5xl font-black uppercase italic tracking-tighter", currentTier.color)}>{currentTier.label} Arena</h2>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
                    {levels.map((lvl) => {
                        const isDone = progress?.some(p => p.id === lvl.toString());
                        const isUnlocked = lvl === 1 || isDone || progress?.some(p => parseInt(p.id) === lvl - 1);
                        return (
                            <Button 
                                key={lvl}
                                disabled={!isUnlocked}
                                variant={isDone ? "default" : "outline"}
                                className={cn("h-24 rounded-2xl flex flex-col gap-1 transition-all", isUnlocked ? "shadow-md hover:scale-105" : "opacity-40")}
                                onClick={() => router.push(`/gaming/last-card/solo?level=${lvl}`)}
                            >
                                <span className="text-2xl font-black font-mono">{lvl}</span>
                                {isDone && <Check className="h-4 w-4 text-white" />}
                            </Button>
                        );
                    })}
                </div>
            </div>
        );
    }

    return (
        <div className="container max-w-xl mx-auto py-12 px-4 pb-24 space-y-12">
             <Button variant="ghost" onClick={() => router.push('?')}><ArrowLeft className="mr-2 h-4 w-4" /> Mode Selection</Button>
             <div className="text-center space-y-4">
                 <div className="bg-emerald-500/10 p-6 rounded-full inline-block">
                    <Users className="h-16 w-16 text-emerald-500" />
                 </div>
                 <h2 className="text-5xl font-black uppercase italic tracking-tighter text-emerald-600">Multiplayer Hub</h2>
                 <p className="text-muted-foreground italic">"Outplay your friends, clear your hand first."</p>
             </div>

             <div className="space-y-6">
                <Button className="w-full h-16 rounded-2xl text-xl font-black uppercase italic bg-emerald-600 hover:bg-emerald-700 shadow-xl" onClick={handleCreateMultiplayer} disabled={isActionInProgress}>
                    {isActionInProgress ? <Loader2 className="animate-spin mr-2" /> : <Plus className="mr-2" />}
                    Create Game Lobby
                </Button>

                <div className="relative py-4">
                    <div className="absolute inset-0 flex items-center"><div className="w-full border-t"></div></div>
                    <div className="relative flex justify-center text-xs uppercase"><span className="bg-background px-2 text-muted-foreground font-bold">OR JOIN ROOM</span></div>
                </div>

                <div className="flex gap-2">
                    <Input 
                        placeholder="6-Digit Code" 
                        value={joinCode} 
                        onChange={(e) => setJoinCode(e.target.value.substring(0, 6))}
                        className="h-16 text-center text-2xl font-mono tracking-widest rounded-2xl border-2"
                    />
                    <Button size="lg" className="h-16 rounded-2xl bg-emerald-500 hover:bg-emerald-600" onClick={handleJoinGame} disabled={isActionInProgress || joinCode.length < 6}>
                        {isActionInProgress ? <Loader2 className="animate-spin" /> : "Join"}
                    </Button>
                </div>
             </div>
        </div>
    );
}
