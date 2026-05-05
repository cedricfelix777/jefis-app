'use client';

import { useState, useMemo } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { 
    ArrowLeft, 
    Gamepad2, 
    User, 
    Users, 
    Plus, 
    Trophy, 
    Check, 
    Copy, 
    Zap, 
    Loader2, 
    ShieldAlert,
    Brain,
    Rocket
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useFirebase, useCollection, useMemoFirebase } from '@/firebase';
import { doc, setDoc, getDoc, collection, query, where } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import { Progress } from '@/components/ui/progress';

const difficultyTiers = [
    { id: 'simple', label: 'Simple', range: [1, 10], color: 'text-green-500', icon: Zap },
    { id: 'medium', label: 'Medium', range: [11, 20], color: 'text-amber-500', icon: Brain },
    { id: 'difficult', label: 'Difficult', range: [21, 30], color: 'text-red-500', icon: Rocket },
];

export default function CheckersLobby() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const mode = searchParams.get('mode');
    const [selectedTier, setSelectedTier] = useState<string | null>(null);
    const [joinCode, setJoinCode] = useState('');
    const [isActionInProgress, setIsActionInProgress] = useState(false);
    const { toast } = useToast();
    const { user, firestore, database } = useFirebase();

    // Progress fetching
    const progressRef = useMemoFirebase(() => {
        if (!user || !firestore) return null;
        return collection(firestore, 'users', user.uid, 'gameProgress', 'checkers', 'soloLevels');
    }, [user, firestore]);
    const { data: progress } = useCollection<any>(progressRef);
    const completedLevelsCount = progress?.length || 0;

    const handleCreateRoom = async () => {
        if (!user || !database) return;
        setIsActionInProgress(true);
        const roomCode = Math.floor(100000 + Math.random() * 900000).toString();
        try {
            await setDoc(doc(firestore!, 'checkers_rooms', roomCode), {
                hostId: user.uid,
                hostName: user.displayName || 'Player 1',
                status: 'waiting',
                turn: 'host',
                boardState: [], // Initial state handled by the room page
                createdAt: new Date().toISOString()
            });
            router.push(`/gaming/checkers/${roomCode}`);
        } catch (e) {
            toast({ variant: 'destructive', title: "Failed to create room" });
        } finally {
            setIsActionInProgress(false);
        }
    };

    const handleJoinRoom = async () => {
        if (!joinCode || !user) return;
        setIsActionInProgress(true);
        const roomRef = doc(firestore!, 'checkers_rooms', joinCode);
        const snap = await getDoc(roomRef);
        if (snap.exists()) {
            await setDoc(roomRef, {
                guestId: user.uid,
                guestName: user.displayName || 'Player 2',
                status: 'active'
            }, { merge: true });
            router.push(`/gaming/checkers/${joinCode}`);
        } else {
            toast({ variant: 'destructive', title: "Room not found" });
            setIsActionInProgress(false);
        }
    };

    if (!mode) {
        return (
            <div className="container max-w-4xl mx-auto py-12 px-4 pb-24 text-center space-y-12">
                <Button variant="ghost" onClick={() => router.push('/gaming')} className="mb-4"><ArrowLeft className="mr-2 h-4 w-4" /> Gaming Zone</Button>
                <div className="space-y-4">
                    <h1 className="text-6xl font-black italic uppercase tracking-tighter text-primary">Checkers</h1>
                    <p className="text-muted-foreground">Select your battle arena</p>
                </div>

                <div className="grid md:grid-cols-2 gap-8">
                    <Card className="hover:shadow-2xl transition-all cursor-pointer group rounded-[2.5rem] border-2 border-transparent hover:border-primary/20 overflow-hidden" onClick={() => router.push('?mode=solo')}>
                        <div className="h-48 bg-primary/5 flex items-center justify-center relative">
                            <Brain className="h-20 w-20 text-primary transition-transform group-hover:scale-110" />
                        </div>
                        <CardHeader>
                            <CardTitle className="text-2xl font-black uppercase italic tracking-tighter">Solo vs AI</CardTitle>
                            <CardDescription>Conquer 30 levels of tactical challenges.</CardDescription>
                        </CardHeader>
                    </Card>

                    <Card className="hover:shadow-2xl transition-all cursor-pointer group rounded-[2.5rem] border-2 border-transparent hover:border-blue-500/20 overflow-hidden" onClick={() => router.push('?mode=multiplayer')}>
                        <div className="h-48 bg-blue-500/5 flex items-center justify-center relative">
                            <Users className="h-20 w-20 text-blue-500 transition-transform group-hover:scale-110" />
                        </div>
                        <CardHeader>
                            <CardTitle className="text-2xl font-black uppercase italic tracking-tighter">Play with Friend</CardTitle>
                            <CardDescription>Invite someone via code for a live duel.</CardDescription>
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
                    <div className="space-y-2">
                        <h2 className="text-4xl font-black uppercase italic tracking-tighter">Choose Difficulty</h2>
                        <div className="flex items-center justify-center gap-4">
                             <div className="bg-primary/10 px-4 py-1 rounded-full text-[10px] font-black uppercase tracking-widest text-primary border border-primary/20">
                                 {completedLevelsCount} / 30 Levels Mastered
                             </div>
                        </div>
                        <Progress value={(completedLevelsCount / 30) * 100} className="h-2 mt-4" />
                    </div>

                    <div className="grid gap-4">
                        {difficultyTiers.map((tier) => (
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

        const currentTier = difficultyTiers.find(t => t.id === selectedTier)!;
        const levels = Array.from({ length: 10 }, (_, i) => currentTier.range[0] + i);

        return (
            <div className="container max-w-4xl mx-auto py-12 px-4 pb-24 space-y-8">
                <Button variant="ghost" onClick={() => setSelectedTier(null)}><ArrowLeft className="mr-2 h-4 w-4" /> Difficutly Selector</Button>
                <div className="text-center space-y-2">
                    <h2 className={cn("text-5xl font-black uppercase italic tracking-tighter", currentTier.color)}>{currentTier.label} Arena</h2>
                    <p className="text-muted-foreground font-medium uppercase tracking-widest text-xs">Unlock your path to King status</p>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
                    {levels.map((lvl) => {
                        const isCompleted = progress?.some(p => p.id === lvl.toString());
                        const isUnlocked = lvl === 1 || isCompleted || progress?.some(p => parseInt(p.id) === lvl - 1);
                        
                        return (
                            <Button 
                                key={lvl}
                                disabled={!isUnlocked}
                                variant={isCompleted ? "default" : "outline"}
                                className={cn(
                                    "h-24 rounded-2xl flex flex-col gap-1 transition-all",
                                    isUnlocked ? "shadow-md hover:scale-105" : "opacity-40"
                                )}
                                onClick={() => router.push(`/gaming/checkers/solo?level=${lvl}`)}
                            >
                                <span className="text-2xl font-black font-mono">{lvl}</span>
                                {isCompleted && <Check className="h-4 w-4 text-white" />}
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
                 <div className="bg-blue-500/10 p-6 rounded-full inline-block mb-4 relative">
                    <Users className="h-16 w-16 text-blue-500" />
                    <div className="absolute -top-1 -right-1 bg-blue-500 h-6 w-6 rounded-full border-2 border-background animate-pulse" />
                 </div>
                 <h2 className="text-5xl font-black uppercase italic tracking-tighter text-blue-600">Multiplayer</h2>
                 <p className="text-muted-foreground">Compete against real tactical minds.</p>
             </div>

             <div className="space-y-6">
                <Button className="w-full h-16 rounded-2xl text-xl font-black uppercase italic bg-blue-600 hover:bg-blue-700 shadow-xl" onClick={handleCreateRoom} disabled={isActionInProgress}>
                    {isActionInProgress ? <Loader2 className="animate-spin mr-2" /> : <Plus className="mr-2" />}
                    Create Battle Room
                </Button>

                <div className="relative py-4">
                    <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-muted-foreground/20"></div></div>
                    <div className="relative flex justify-center text-xs uppercase"><span className="bg-background px-2 text-muted-foreground">OR JOIN EXISTING</span></div>
                </div>

                <div className="flex gap-2">
                    <Input 
                        placeholder="Enter 6-digit Code" 
                        value={joinCode} 
                        onChange={(e) => setJoinCode(e.target.value.substring(0, 6))}
                        className="h-16 text-center text-2xl font-mono tracking-widest rounded-2xl border-2"
                    />
                    <Button size="lg" className="h-16 rounded-2xl bg-blue-500 hover:bg-blue-600" onClick={handleJoinRoom} disabled={isActionInProgress || joinCode.length < 6}>
                        {isActionInProgress ? <Loader2 className="animate-spin" /> : "Join"}
                    </Button>
                </div>
             </div>
        </div>
    );
}
