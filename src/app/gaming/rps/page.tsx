'use client';

import { useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { useFirebase, useCollection, useMemoFirebase } from '@/firebase';
import { ref, set, get } from 'firebase/database';
import { collection } from 'firebase/firestore';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Scissors, Plus, Users, Loader2, ArrowLeft, Info, Hand, Square, Brain, Lock, CheckCircle2, Zap } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import Image from 'next/image';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from '@/components/ui/dialog';
import { LEVEL_CONFIGS } from '@/lib/level-config';
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area';
import { cn } from '@/lib/utils';

type ViewState = 'mode-selection' | 'level-selection';

export default function RPSLobbyPage() {
    const router = useRouter();
    const { user, firestore, database } = useFirebase();
    const { toast } = useToast();

    const [view, setViewState] = useState<ViewState>('mode-selection');
    const [joinCode, setJoinCode] = useState('');
    const [isCreating, setIsCreating] = useState(false);
    const [isJoining, setIsJoining] = useState(false);

    const progressRef = useMemoFirebase(() => {
        if (!user || !firestore) return null;
        return collection(firestore, 'users', user.uid, 'gameProgress', 'rps', 'soleLevels');
    }, [user, firestore]);

    const { data: progressData } = useCollection(progressRef);

    const completedLevelIds = useMemo(() => {
        if (!progressData) return new Set<number>();
        return new Set(progressData.map(p => parseInt(p.id)));
    }, [progressData]);

    const lastUnlockedLevel = useMemo(() => {
        let max = 1;
        completedLevelIds.forEach(id => {
            if (id + 1 > max) max = id + 1;
        });
        return Math.min(max, 10);
    }, [completedLevelIds]);

    const generateCode = () => Math.floor(100000 + Math.random() * 900000).toString();

    const handleCreateRoom = async () => {
        if (!user || !database) return;
        setIsCreating(true);
        const code = generateCode();
        try {
            await set(ref(database, `games/rps/${code}`), {
                code,
                createdAt: Date.now(),
                status: 'waiting',
                players: { [user.uid]: { id: user.uid, name: user.displayName || 'P1', choice: null } }
            });
            router.push(`/gaming/rps/${code}`);
        } catch (e) {
            toast({ variant: 'destructive', title: 'Failed to create room' });
        } finally {
            setIsCreating(false);
        }
    };

    if (view === 'mode-selection') {
        return (
            <div className="container max-w-4xl mx-auto py-12 px-4 pb-24 text-center space-y-12 animate-in fade-in">
                <Button variant="ghost" onClick={() => router.push('/gaming')} className="rounded-full">
                    <ArrowLeft className="mr-2 h-4 w-4" /> Hub
                </Button>

                <div className="space-y-4">
                    <div className="bg-primary/10 p-4 rounded-full inline-block mb-4">
                        <Scissors className="h-12 w-12 text-primary" />
                    </div>
                    <h1 className="text-4xl font-headline font-bold text-primary mb-2 uppercase tracking-tighter italic">RPS Duel</h1>
                </div>

                <div className="grid md:grid-cols-2 gap-8">
                    <ModeCard 
                        title="AI Challenge"
                        icon={<Brain className="h-12 w-12 text-primary" />}
                        desc="Test your pattern intuition against Estel AI. 10 levels of best-of-X rounds."
                        onClick={() => setViewState('level-selection')}
                    />
                    <ModeCard 
                        title="Live Duel"
                        icon={<Users className="h-12 w-12 text-blue-500" />}
                        desc="Create a room and invite a friend for instant synchronous combat."
                        onClick={handleCreateRoom}
                    />
                </div>
            </div>
        );
    }

    if (view === 'level-selection') {
        return (
            <div className="container max-w-5xl mx-auto py-12 px-4 pb-24 space-y-8 animate-in zoom-in-95">
                <Button variant="ghost" onClick={() => setViewState('mode-selection')} className="rounded-full">
                    <ArrowLeft className="mr-2 h-4 w-4" /> Back to Modes
                </Button>
                
                <div className="text-center">
                    <h2 className="text-5xl font-black uppercase italic tracking-tighter">Campaign Map</h2>
                    <p className="text-muted-foreground font-bold text-xs uppercase mt-2 tracking-widest">
                        Cleared: {completedLevelIds.size} / 10 Tiers
                    </p>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-5 gap-6 pt-8">
                    {LEVEL_CONFIGS['rps'].map((lvl) => (
                        <LevelCard 
                            key={lvl.id} 
                            lvl={lvl} 
                            isLocked={lvl.id > lastUnlockedLevel}
                            isCompleted={completedLevelIds.has(lvl.id)}
                            onPlay={() => router.push(`/gaming/rps/solo?level=${lvl.id}`)}
                        />
                    ))}
                </div>
            </div>
        );
    }

    return null;
}

function LevelCard({ lvl, isLocked, isCompleted, onPlay }: any) {
    return (
        <Card className={cn(
            "relative w-full h-auto flex flex-col items-center justify-center p-6 rounded-[2rem] transition-all border-4",
            isLocked ? "bg-muted/40 grayscale opacity-40 border-transparent" : (isCompleted ? "bg-primary/5 border-green-500/20" : "bg-card border-primary/20 shadow-xl scale-105")
        )}>
            {isCompleted && <CheckCircle2 className="absolute top-4 right-4 h-5 w-5 text-green-500" />}
            {isLocked && <Lock className="h-8 w-8 text-muted-foreground mb-2" />}
            
            <span className="text-3xl font-black italic tracking-tighter mb-1">{lvl.id}</span>
            <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-4">{lvl.label}</p>
            
            <Button 
                size="sm" 
                disabled={isLocked}
                onClick={onPlay}
                className={cn(
                    "w-full rounded-xl font-black uppercase tracking-tighter text-[10px]",
                    !isLocked && !isCompleted ? "bg-primary shadow-lg" : "bg-muted"
                )}
            >
                {isLocked ? "Locked" : (isCompleted ? "Replay" : "Start")}
            </Button>
        </Card>
    );
}

function ModeCard({ title, icon, desc, onClick }: any) {
    return (
        <Card className="hover:shadow-2xl transition-all cursor-pointer group rounded-[2.5rem] border-2 border-transparent hover:border-primary/20 bg-card text-left" onClick={onClick}>
            <CardHeader className="p-8 pb-4 flex flex-row items-center gap-6">
                <div className="h-20 w-20 rounded-3xl bg-muted flex items-center justify-center transition-transform group-hover:scale-110">
                    {icon}
                </div>
                <CardTitle className="text-3xl font-black uppercase italic tracking-tighter">{title}</CardTitle>
            </CardHeader>
            <CardContent className="p-8 pt-0">
                <p className="text-sm text-muted-foreground leading-relaxed font-medium">{desc}</p>
                <div className="mt-6 flex items-center text-primary font-black uppercase tracking-widest text-xs">
                    Enter Arena <Zap className="ml-2 h-4 w-4 fill-current" />
                </div>
            </CardContent>
        </Card>
    );
}
