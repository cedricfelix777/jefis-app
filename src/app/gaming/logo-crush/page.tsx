
'use client';

import React, { useState, useMemo } from 'react';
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
    Target,
    Settings2
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { LEVEL_CONFIGS } from '@/lib/level-config';
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area';
import { audioManager } from '@/lib/audio-manager';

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

    return (
        <div className="min-h-screen flex flex-col p-4 pb-24 relative overflow-hidden bg-cover bg-fixed" style={{ 
            backgroundImage: 'linear-gradient(135deg, rgba(30, 64, 175, 0.95), rgba(126, 34, 206, 0.95), rgba(190, 24, 93, 0.95)), url("data:image/svg+xml,%3Csvg width=\'100\' height=\'100\' viewBox=\'0 0 100 100\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Ccircle cx=\'20\' cy=\'20\' r=\'10\' fill=\'white\' fill-opacity=\'0.05\'/%3E%3Ccircle cx=\'70\' cy=\'60\' r=\'15\' fill=\'white\' fill-opacity=\'0.03\'/%3E%3Ccircle cx=\'40\' cy=\'80\' r=\'8\' fill=\'white\' fill-opacity=\'0.04\'/%3E%3C/svg%3E")'
        }}>
            <div className="container max-w-4xl mx-auto py-12 text-center space-y-12 z-10">
                <div className="flex items-center justify-between">
                    <Button variant="ghost" onClick={() => router.push('/gaming')} className="text-white hover:bg-white/10 rounded-full h-10 px-4">
                        <ArrowLeft className="mr-2 h-4 w-4" /> Hub
                    </Button>
                    <div className="flex gap-2">
                        <div className="bg-white/10 backdrop-blur-md px-4 py-2 rounded-full border border-white/20 text-white font-black text-xs uppercase tracking-widest">
                            High-Speed Combat
                        </div>
                        <Button variant="ghost" size="icon" className="rounded-full bg-white/10 h-10 w-10 text-white" onClick={() => router.push('/gaming')}>
                            <Settings2 className="h-5 w-5" />
                        </Button>
                    </div>
                </div>

                <div className="space-y-4">
                    <div className="bg-white/10 p-6 rounded-[2rem] inline-block mb-4 border border-white/20 backdrop-blur-md shadow-2xl">
                        <Target className="h-16 w-16 text-white animate-pulse" />
                    </div>
                    <h1 className="text-6xl font-black italic uppercase tracking-tighter text-white drop-shadow-lg leading-none">Logo Crush</h1>
                    <p className="text-white/60 uppercase tracking-[0.2em] text-xs font-bold">Bubble Tactics & Speed</p>
                </div>

                {view === 'mode-selection' ? (
                    <div className="grid md:grid-cols-2 gap-8 animate-in fade-in">
                        <ModeCard 
                            title="Solo vs AI" 
                            desc="Outpace Estel's greedy algorithms across 30 levels." 
                            icon={<Brain className="h-20 w-20 text-white" />}
                            onClick={() => {
                                audioManager.playSFX('click');
                                setViewState('level-selection');
                            }}
                        />
                        <ModeCard 
                            title="Endless Mode" 
                            desc="Infinite grids. No AI. Just high-score chasing." 
                            icon={<RefreshCcw className="h-20 w-20 text-white" />}
                            onClick={() => router.push('/gaming/logo-crush/endless')}
                        />
                    </div>
                ) : (
                    <div className="container max-w-5xl mx-auto space-y-8 animate-in zoom-in-95">
                        <Button variant="ghost" onClick={() => setViewState('mode-selection')} className="rounded-full text-white hover:bg-white/10">
                            <ArrowLeft className="mr-2 h-4 w-4" /> Back to Modes
                        </Button>
                        
                        <div className="text-center">
                            <h2 className="text-5xl font-black uppercase italic tracking-tighter text-white">Icon Campaign</h2>
                            <p className="text-white/40 font-bold text-xs uppercase mt-2 tracking-widest">
                                Progress: {completedLevelIds.size} / 30 Levels
                            </p>
                        </div>

                        <div className="hidden md:grid grid-cols-5 gap-6 pt-8">
                            {LEVEL_CONFIGS['logo-crush'].map((lvl) => (
                                <LevelCard 
                                    key={lvl.id} 
                                    lvl={lvl} 
                                    isLocked={lvl.id > lastUnlockedLevel}
                                    isCurrent={lvl.id === lastUnlockedLevel}
                                    isCompleted={completedLevelIds.has(lvl.id)}
                                    onPlay={() => {
                                        audioManager.playSFX('click');
                                        router.push(`/gaming/logo-crush/${lvl.id}`);
                                    }}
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
                                            isCurrent={lvl.id === lastUnlockedLevel}
                                            isCompleted={completedLevelIds.has(lvl.id)}
                                            onPlay={() => {
                                                audioManager.playSFX('click');
                                                router.push(`/gaming/logo-crush/${lvl.id}`);
                                            }}
                                        />
                                    ))}
                                </div>
                                <ScrollBar orientation="horizontal" />
                            </ScrollArea>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}

function ModeCard({ title, desc, icon, onClick }: any) {
    return (
        <Card className="hover:shadow-2xl transition-all cursor-pointer group rounded-[3rem] border-2 border-white/20 bg-white/10 backdrop-blur-md text-white overflow-hidden" onClick={onClick}>
            <div className="h-48 bg-white/5 flex items-center justify-center transition-transform group-hover:scale-110">
                {icon}
            </div>
            <CardHeader className="p-8">
                <CardTitle className="text-3xl font-black uppercase italic tracking-tighter">{title}</CardTitle>
                <CardDescription className="text-white/60 font-medium mt-2">{desc}</CardDescription>
            </CardHeader>
        </Card>
    );
}

function LevelCard({ lvl, isLocked, isCurrent, isCompleted, onPlay }: any) {
    return (
        <Card className={cn(
            "relative w-40 h-48 md:w-full md:h-auto flex flex-col items-center justify-center p-6 rounded-[2rem] transition-all border-4",
            isLocked ? "bg-black/20 grayscale opacity-40 border-transparent pointer-events-none" : 
            isCurrent ? "bg-indigo-500/20 border-orange-500 shadow-2xl scale-105" :
            isCompleted ? "bg-indigo-500/20 border-indigo-500/40" : "bg-white/10 border-white/20 shadow-xl"
        )}>
            {isCompleted && <CheckCircle2 className="absolute top-4 right-4 h-5 w-5 text-indigo-400" />}
            {isLocked && <Lock className="h-8 w-8 text-white/20 mb-2" />}
            
            <span className="text-3xl font-black italic tracking-tighter mb-1 text-white">{lvl.id}</span>
            <p className="text-[10px] font-black uppercase tracking-widest text-white/40 mb-4">{lvl.tier}</p>
            
            <Button 
                size="sm" 
                disabled={isLocked}
                onClick={onPlay}
                className={cn(
                    "w-full rounded-xl font-black uppercase tracking-tighter text-[10px]",
                    isCurrent ? "bg-orange-600 text-white shadow-lg animate-pulse" :
                    !isLocked && !isCompleted ? "bg-indigo-600 text-white shadow-lg" : "bg-white/5 text-white/40"
                )}
            >
                {isLocked ? "Locked" : (isCurrent ? "Continue" : (isCompleted ? "Replay" : "Start"))}
            </Button>
        </Card>
    );
}
