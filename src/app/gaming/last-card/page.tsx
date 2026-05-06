'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { 
    ArrowLeft, 
    Brain, 
    Users, 
    HelpCircle, 
    Zap, 
    Trophy, 
    Loader2, 
    RefreshCcw,
    X,
    Lock,
    CheckCircle2,
    Play
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useFirebase, useCollection, useMemoFirebase } from '@/firebase';
import { collection, doc, query, orderBy } from 'firebase/firestore';
import { useLocalStorage } from '@/hooks/use-local-storage';
import { audioManager } from '@/lib/audio-manager';
import { type GameSettings } from '../page';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from '@/components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { LEVEL_CONFIGS } from '@/lib/level-config';
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area';

type ViewState = 'mode-selection' | 'level-selection' | 'playing';
type PlayMode = 'solo' | 'multiplayer';

export default function LastCardLobby() {
    const router = useRouter();
    const { user, firestore } = useFirebase();
    const [view, setViewState] = useState<ViewState>('mode-selection');
    const [mode, setMode] = useState<PlayMode | null>(null);
    const [settings] = useLocalStorage<GameSettings>('gameSettings', {} as any);

    const progressRef = useMemoFirebase(() => {
        if (!user || !firestore) return null;
        return collection(firestore, 'users', user.uid, 'gameProgress', 'lastCard', 'soleLevels');
    }, [user, firestore]);

    const { data: progressData, isLoading: isProgressLoading } = useCollection(progressRef);

    const completedLevelIds = useMemo(() => {
        if (!progressData) return new Set<number>();
        return new Set(progressData.map(p => parseInt(p.id)));
    }, [progressData]);

    const lastUnlockedLevel = useMemo(() => {
        let max = 1;
        completedLevelIds.forEach(id => {
            if (id + 1 > max) max = id + 1;
        });
        return Math.min(max, 30);
    }, [completedLevelIds]);

    useEffect(() => {
        if (view === 'playing') {
            audioManager.playBGM(settings.musicStyle || 'Calm', settings.musicEnabled);
        }
        return () => audioManager.stopBGM();
    }, [view, settings]);

    if (view === 'mode-selection') {
        return (
            <div className="container max-w-4xl mx-auto py-12 px-4 pb-24 text-center space-y-12 animate-in fade-in duration-500">
                <div className="flex items-center justify-between">
                    <Button variant="ghost" onClick={() => router.push('/gaming')} className="rounded-full">
                        <ArrowLeft className="mr-2 h-4 w-4" /> Gaming Hub
                    </Button>
                    <InstructionsModal />
                </div>

                <div className="space-y-4">
                    <h1 className="text-6xl font-black italic uppercase tracking-tighter text-primary">Last Card</h1>
                    <p className="text-muted-foreground uppercase tracking-widest text-xs font-bold">Tactical Card Battle</p>
                </div>

                <div className="grid md:grid-cols-2 gap-8">
                    <ModeCard 
                        title="Solo Mode"
                        icon={<Brain className="h-12 w-12 text-primary" />}
                        desc="Play against AI opponents. 30 levels of increasing difficulty. Earn XP and climb leaderboards."
                        onClick={() => { setMode('solo'); setViewState('level-selection'); }}
                    />
                    <ModeCard 
                        title="Multiplayer"
                        icon={<Users className="h-12 w-12 text-blue-500" />}
                        desc="Invite 1-3 friends via room code. Real-time sync. Tournament scoring with round wins."
                        onClick={() => { setMode('multiplayer'); setViewState('playing'); }}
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
                        Completed: {completedLevelIds.size} / 30 Levels
                    </p>
                </div>

                {/* Mobile Carousel */}
                <div className="md:hidden">
                    <ScrollArea className="w-full pb-4">
                        <div className="flex gap-4 px-4">
                            {LEVEL_CONFIGS['last-card'].map((lvl) => (
                                <LevelCard 
                                    key={lvl.id} 
                                    lvl={lvl} 
                                    isLocked={lvl.id > lastUnlockedLevel}
                                    isCompleted={completedLevelIds.has(lvl.id)}
                                    onPlay={() => router.push(`/gaming/last-card/solo?level=${lvl.id}`)}
                                />
                            ))}
                        </div>
                        <ScrollBar orientation="horizontal" />
                    </ScrollArea>
                </div>

                {/* Desktop Grid */}
                <div className="hidden md:grid grid-cols-5 gap-6 pt-8">
                    {LEVEL_CONFIGS['last-card'].map((lvl) => (
                        <LevelCard 
                            key={lvl.id} 
                            lvl={lvl} 
                            isLocked={lvl.id > lastUnlockedLevel}
                            isCompleted={completedLevelIds.has(lvl.id)}
                            onPlay={() => router.push(`/gaming/last-card/solo?level=${lvl.id}`)}
                        />
                    ))}
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-4">
             <Button variant="ghost" onClick={() => setViewState('mode-selection')} className="absolute top-4 left-4 text-white">
                <ArrowLeft className="mr-2 h-4 w-4" /> Exit Match
            </Button>
            <div className="text-center text-white space-y-4">
                <Loader2 className="h-12 w-12 animate-spin text-primary mx-auto" />
                <h2 className="text-2xl font-black italic uppercase tracking-tighter">Initializing Duel...</h2>
                <p className="text-muted-foreground">Preparing optimized deck and engine.</p>
            </div>
        </div>
    );
}

function ModeCard({ title, icon, desc, onClick }: any) {
    return (
        <Card className="hover:shadow-2xl transition-all cursor-pointer group rounded-[2.5rem] border-2 border-transparent hover:border-primary/20 overflow-hidden bg-card text-left" onClick={onClick}>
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

function LevelCard({ lvl, isLocked, isCompleted, onPlay }: any) {
    return (
        <Card className={cn(
            "relative w-40 h-48 md:w-full md:h-auto flex flex-col items-center justify-center p-6 rounded-[2rem] transition-all border-4",
            isLocked ? "bg-muted/40 grayscale opacity-40 border-transparent" : (isCompleted ? "bg-green-500/5 border-green-500/20" : "bg-card border-primary/20 shadow-xl scale-105 ring-2 ring-primary/10")
        )}>
            {isCompleted && <CheckCircle2 className="absolute top-4 right-4 h-5 w-5 text-green-500" />}
            {isLocked && <Lock className="h-8 w-8 text-muted-foreground mb-2" />}
            
            <span className="text-3xl font-black italic tracking-tighter mb-1">{lvl.id}</span>
            <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-4">{lvl.tier}</p>
            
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

function InstructionsModal() {
    return (
        <Dialog>
            <DialogTrigger asChild>
                <Button variant="ghost" size="icon" className="rounded-full bg-muted/50 h-10 w-10">
                    <HelpCircle className="h-5 w-5" />
                </Button>
            </DialogTrigger>
            <DialogContent className="rounded-[2.5rem] max-w-lg border-none shadow-2xl overflow-hidden p-0">
                <div className="bg-primary p-6 text-white text-center">
                    <HelpCircle className="h-10 w-10 mx-auto mb-2" />
                    <h2 className="text-3xl font-black italic uppercase tracking-tighter">How to Play</h2>
                </div>
                <div className="p-8 space-y-6">
                    <p className="text-sm text-muted-foreground leading-relaxed font-medium">
                        Play cards matching the current suit or value. The goal is to be the first to empty your hand. 
                        Watch out for special cards that can turn the tide!
                    </p>
                    
                    <Table>
                        <TableHeader>
                            <TableRow className="hover:bg-transparent">
                                <TableHead className="w-24 text-[10px] font-black uppercase">Card</TableHead>
                                <TableHead className="text-[10px] font-black uppercase">Effect</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            <RuleRow icon="2️⃣" label="Pick 2" desc="Next player draws 2 cards unless they stack another 2." />
                            <RuleRow icon="7️⃣" label="Skip" desc="The next player's turn is skipped immediately." />
                            <RuleRow icon="8️⃣" label="Reverse" desc="Changes the direction of play (Clockwise/Counter)." />
                            <RuleRow icon="🃏" label="Joker" desc="Wildcard! Next player picks 5 cards." />
                        </TableBody>
                    </Table>

                    <div className="bg-amber-50 p-4 rounded-2xl border border-amber-100 flex items-start gap-3">
                        <Zap className="h-5 w-5 text-amber-500 shrink-0 mt-0.5" />
                        <p className="text-xs font-bold text-amber-900 italic">
                            CRITICAL: Call "Last Card!" when you have 1 card left. If caught not calling it, draw +2 penalty!
                        </p>
                    </div>
                </div>
                <DialogFooter className="p-6 pt-0">
                    <Button className="w-full rounded-xl uppercase font-black tracking-tighter" onClick={() => {}}>Got It</Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}

function RuleRow({ icon, label, desc }: any) {
    return (
        <TableRow className="hover:bg-muted/30 border-none">
            <TableCell className="font-bold flex items-center gap-2"><span>{icon}</span> {label}</TableCell>
            <TableCell className="text-xs text-muted-foreground">{desc}</TableCell>
        </TableRow>
    );
}
