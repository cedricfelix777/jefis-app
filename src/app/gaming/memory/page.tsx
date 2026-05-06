'use client';

import React, { useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Brain, HelpCircle, Trophy, Zap, Timer, Star, CheckCircle2, Play, Lock, ArrowLeft } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from '@/components/ui/dialog';
import { useFirebase, useCollection, useMemoFirebase } from '@/firebase';
import { collection } from 'firebase/firestore';
import { LEVEL_CONFIGS } from '@/lib/level-config';
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area';
import { cn } from '@/lib/utils';

export default function MemoryLobbyPage() {
    const router = useRouter();
    const { user, firestore } = useFirebase();

    const progressRef = useMemoFirebase(() => {
        if (!user || !firestore) return null;
        return collection(firestore, 'users', user.uid, 'gameProgress', 'patternRecall', 'soleLevels');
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

    return (
        <div className="container max-w-5xl mx-auto py-12 px-4 pb-24 text-center space-y-12">
            <div className="flex items-center justify-between">
                <Button variant="ghost" onClick={() => router.push('/gaming')} className="rounded-full">
                    <ArrowLeft className="mr-2 h-4 w-4" /> Hub
                </Button>
                <InstructionsModal />
            </div>

            <div className="space-y-4">
                <div className="bg-pink-500/10 p-6 rounded-3xl inline-block mb-4 relative">
                    <Brain className="h-16 w-16 text-pink-500 animate-pulse" />
                </div>
                <h1 className="text-4xl font-headline font-bold text-primary mb-2 uppercase tracking-tight italic">Pattern Recall</h1>
                <p className="text-muted-foreground font-medium">Progress through 30 levels of visual sequences.</p>
            </div>

            <div className="space-y-8">
                <div className="text-center">
                    <h2 className="text-2xl font-black uppercase italic tracking-tighter">Level Selection</h2>
                    <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Progression: {completedLevelIds.size} / 30</p>
                </div>

                <div className="hidden md:grid grid-cols-5 gap-6">
                    {LEVEL_CONFIGS['memory'].map((lvl) => (
                        <LevelCard 
                            key={lvl.id} 
                            lvl={lvl} 
                            isLocked={lvl.id > lastUnlockedLevel}
                            isCompleted={completedLevelIds.has(lvl.id)}
                            onPlay={() => router.push(`/gaming/memory/solo?level=${lvl.id}`)}
                        />
                    ))}
                </div>

                <div className="md:hidden">
                    <ScrollArea className="w-full pb-4">
                        <div className="flex gap-4 px-4">
                            {LEVEL_CONFIGS['memory'].map((lvl) => (
                                <LevelCard 
                                    key={lvl.id} 
                                    lvl={lvl} 
                                    isLocked={lvl.id > lastUnlockedLevel}
                                    isCompleted={completedLevelIds.has(lvl.id)}
                                    onPlay={() => router.push(`/gaming/memory/solo?level=${lvl.id}`)}
                                />
                            ))}
                        </div>
                        <ScrollBar orientation="horizontal" />
                    </ScrollArea>
                </div>
            </div>
        </div>
    );
}

function LevelCard({ lvl, isLocked, isCompleted, onPlay }: any) {
    return (
        <Card className={cn(
            "relative w-40 h-48 md:w-full md:h-auto flex flex-col items-center justify-center p-6 rounded-[2rem] transition-all border-4",
            isLocked ? "bg-muted/40 grayscale opacity-40 border-transparent" : (isCompleted ? "bg-pink-500/5 border-pink-500/20" : "bg-card border-primary/20 shadow-xl scale-105 ring-2 ring-primary/10")
        )}>
            {isCompleted && <CheckCircle2 className="absolute top-4 right-4 h-5 w-5 text-pink-500" />}
            {isLocked && <Lock className="h-8 w-8 text-muted-foreground mb-2" />}
            
            <span className="text-3xl font-black italic tracking-tighter mb-1">{lvl.id}</span>
            <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-4">{lvl.tier}</p>
            
            <Button 
                size="sm" 
                disabled={isLocked}
                onClick={onPlay}
                className={cn(
                    "w-full rounded-xl font-black uppercase tracking-tighter text-[10px]",
                    !isLocked && !isCompleted ? "bg-pink-500 shadow-lg hover:bg-pink-600" : "bg-muted"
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
                <Button variant="ghost" size="icon" className="rounded-full bg-muted/50 h-10 w-10"><HelpCircle className="h-5 w-5" /></Button>
            </DialogTrigger>
            <DialogContent className="rounded-[2.5rem] max-w-lg border-none shadow-2xl p-0 overflow-hidden">
                <div className="bg-pink-500 p-6 text-white text-center">
                    <Brain className="h-10 w-10 mx-auto mb-2" />
                    <h2 className="text-3xl font-black italic uppercase tracking-tighter">Memory Training</h2>
                </div>
                <div className="p-8 space-y-8 text-center">
                    <div className="space-y-4">
                        <StepItem num="1" icon={<Zap className="h-4 w-4"/>} text="Watch carefully as tiles flash in sequence." />
                        <StepItem num="2" icon={<Timer className="h-4 w-4"/>} text="Repeat the sequence exactly after it disappears." />
                        <StepItem num="3" icon={<Star className="h-4 w-4"/>} text="Complete the round to add a new tile and increase speed!" />
                    </div>
                </div>
                <DialogFooter className="p-6 pt-0">
                    <Button className="w-full rounded-xl uppercase font-black tracking-tighter bg-pink-500 hover:bg-pink-600" onClick={() => {}}>Understand</Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}

function StepItem({ num, icon, text }: any) {
    return (
        <div className="flex items-start gap-3 text-left">
            <div className="h-6 w-6 rounded-full bg-pink-500/10 text-pink-600 flex items-center justify-center font-black text-xs shrink-0">{num}</div>
            <p className="text-sm font-medium leading-relaxed">{text}</p>
        </div>
    );
}
