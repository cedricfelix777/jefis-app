'use client';

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { useFirebase, useCollection, useMemoFirebase } from '@/firebase';
import { collection } from 'firebase/firestore';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { 
    Brain, 
    RefreshCcw, 
    ArrowLeft, 
    Zap, 
    Trophy,
    Lock,
    CheckCircle2,
    Play
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { LEVEL_CONFIGS } from '@/lib/level-config';
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area';

type ViewState = 'mode-selection' | 'level-selection';

export default function LogoCrushPage() {
    const router = useRouter();
    const { user, firestore } = useFirebase();
    const [view, setViewState] = useState<ViewState>('mode-selection');

    const progressRef = useMemoFirebase(() => {
        if (!user || !firestore) return null;
        return collection(firestore, 'users', user.uid, 'gameProgress', 'logoCrush', 'soleLevels');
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
        return Math.min(max, 30);
    }, [completedLevelIds]);

    if (view === 'mode-selection') {
        return (
            <div className="container max-w-4xl mx-auto py-12 px-4 pb-24 text-center space-y-12 animate-in fade-in duration-500">
                <Button variant="ghost" onClick={() => router.push('/gaming')} className="mb-4"><ArrowLeft className="mr-2 h-4 w-4" /> Hub</Button>
                <div className="space-y-4">
                    <h1 className="text-6xl font-black italic uppercase tracking-tighter text-primary">Logo Crush</h1>
                    <p className="text-muted-foreground uppercase tracking-[0.2em] text-xs font-bold">Bubble Tactics & Speed</p>
                </div>

                <div className="grid md:grid-cols-2 gap-8">
                    <ModeCard 
                        title="Solo vs AI" 
                        desc="Outpace Estel's greedy algorithms across 30 levels." 
                        icon={<Brain className="h-20 w-20 text-primary" />}
                        onClick={() => setViewState('level-selection')}
                    />
                    <ModeCard 
                        title="Endless Mode" 
                        desc="Infinite grids. No AI. Just high-score chasing." 
                        icon={<RefreshCcw className="h-20 w-20 text-emerald-500" />}
                        onClick={() => router.push('/gaming/logo-crush/endless')}
                    />
                </div>
            </div>
        );
    }

    if (view === 'level-selection') {
        return (
            <div className="container max-w-5xl mx-auto py-12 px-4 pb-24 space-y-8 animate-in zoom-in-95">
                <Button variant="ghost" onClick={() => setViewState('mode-selection')} className="rounded-full">
                    <ArrowLeft className="mr-2 h-4 w-4" /> Back
                </Button>
                
                <div className="text-center">
                    <h2 className="text-5xl font-black uppercase italic tracking-tighter">Icon Campaign</h2>
                    <p className="text-muted-foreground font-bold text-xs uppercase mt-2 tracking-widest">
                        Progress: {completedLevelIds.size} / 30 Levels
                    </p>
                </div>

                <div className="hidden md:grid grid-cols-5 gap-6 pt-8">
                    {LEVEL_CONFIGS['logo-crush'].map((lvl) => (
                        <LevelCard 
                            key={lvl.id} 
                            lvl={lvl} 
                            isLocked={lvl.id > lastUnlockedLevel}
                            isCompleted={completedLevelIds.has(lvl.id)}
                            onPlay={() => router.push(`/gaming/logo-crush/${lvl.id}`)}
                        />
                    ))}
                </div>

                <div className="md:hidden">
                    <ScrollArea className="w-full pb-4">
                        <div className="flex gap-4 px-4">
                            {LEVEL_CONFIGS['logo-crush'].map((lvl) => (
                                <LevelCard 
                                    key={lvl.id} 
                                    lvl={lvl} 
                                    isLocked={lvl.id > lastUnlockedLevel}
                                    isCompleted={completedLevelIds.has(lvl.id)}
                                    onPlay={() => router.push(`/gaming/logo-crush/${lvl.id}`)}
                                />
                            ))}
                        </div>
                        <ScrollBar orientation="horizontal" />
                    </ScrollArea>
                </div>
            </div>
        );
    }

    return null;
}

function ModeCard({ title, desc, icon, onClick }: any) {
    return (
        <Card className="hover:shadow-2xl transition-all cursor-pointer group rounded-[2.5rem] border-2 border-transparent hover:border-primary/20 overflow-hidden bg-card" onClick={onClick}>
            <div className="h-48 bg-primary/5 flex items-center justify-center transition-transform group-hover:scale-110">
                {icon}
            </div>
            <CardHeader>
                <CardTitle className="text-2xl font-black uppercase italic tracking-tighter">{title}</CardTitle>
                <CardDescription>{desc}</CardDescription>
            </CardHeader>
        </Card>
    );
}

function LevelCard({ lvl, isLocked, isCompleted, onPlay }: any) {
    return (
        <Card className={cn(
            "relative w-40 h-48 md:w-full md:h-auto flex flex-col items-center justify-center p-6 rounded-[2rem] transition-all border-4",
            isLocked ? "bg-muted/40 grayscale opacity-40 border-transparent" : (isCompleted ? "bg-indigo-500/5 border-indigo-500/20" : "bg-card border-primary/20 shadow-xl scale-105")
        )}>
            {isCompleted && <CheckCircle2 className="absolute top-4 right-4 h-5 w-5 text-indigo-500" />}
            {isLocked && <Lock className="h-8 w-8 text-muted-foreground mb-2" />}
            
            <span className="text-3xl font-black italic tracking-tighter mb-1">{lvl.id}</span>
            <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-4">{lvl.tier}</p>
            
            <Button 
                size="sm" 
                disabled={isLocked}
                onClick={onPlay}
                className={cn(
                    "w-full rounded-xl font-black uppercase tracking-tighter text-[10px]",
                    !isLocked && !isCompleted ? "bg-indigo-600 shadow-lg" : "bg-muted"
                )}
            >
                {isLocked ? "Locked" : (isCompleted ? "Replay" : "Start")}
            </Button>
        </Card>
    );
}
