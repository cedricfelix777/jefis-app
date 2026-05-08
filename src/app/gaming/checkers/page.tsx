
'use client';

import React, { useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { 
    ArrowLeft, 
    Brain, 
    Users, 
    HelpCircle, 
    Trophy,
    ArrowRight,
    Grid3X3,
    CheckCircle2,
    Lock,
    Settings2,
    Zap
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useFirebase, useCollection, useMemoFirebase } from '@/firebase';
import { collection } from 'firebase/firestore';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from '@/components/ui/dialog';
import { LEVEL_CONFIGS } from '@/lib/level-config';
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area';
import { audioManager } from '@/lib/audio-manager';

type ViewState = 'mode-selection' | 'level-selection';

export default function CheckersLobby() {
    const router = useRouter();
    const { user, firestore } = useFirebase();
    const [view, setViewState] = useState<ViewState>('mode-selection');

    const progressRef = useMemoFirebase(() => {
        if (!user || !firestore) return null;
        return collection(firestore, 'users', user.uid, 'gameProgress', 'checkers', 'soleLevels');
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
            backgroundImage: 'linear-gradient(135deg, rgba(20, 20, 20, 0.95), rgba(40, 40, 40, 0.95)), url("data:image/svg+xml,%3Csvg width=\'40\' height=\'40\' viewBox=\'0 0 40 40\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Crect x=\'0\' y=\'0\' width=\'20\' height=\'20\' fill=\'%23ff0000\' fill-opacity=\'0.05\'/%3E%3Crect x=\'20\' y=\'20\' width=\'20\' height=\'20\' fill=\'%23ff0000\' fill-opacity=\'0.05\'/%3E%3C/svg%3E")'
        }}>
            <div className="container max-w-4xl mx-auto py-12 text-center space-y-12 z-10">
                <div className="flex items-center justify-between">
                    <Button variant="ghost" onClick={() => router.push('/gaming')} className="rounded-full text-white hover:bg-white/10">
                        <ArrowLeft className="mr-2 h-4 w-4" /> Hub
                    </Button>
                    <div className="flex gap-2">
                        <InstructionsModal />
                        <Button variant="ghost" size="icon" className="rounded-full bg-white/10 h-10 w-10 text-white" onClick={() => router.push('/gaming')}>
                            <Settings2 className="h-5 w-5" />
                        </Button>
                    </div>
                </div>

                <div className="space-y-4">
                    <h1 className="text-6xl font-black italic uppercase tracking-tighter text-red-500 drop-shadow-lg">Checkers</h1>
                    <p className="text-white/60 uppercase tracking-widest text-xs font-bold">Tactical Conquest</p>
                </div>

                {view === 'mode-selection' ? (
                    <div className="grid md:grid-cols-2 gap-8">
                        <ModeCard 
                            title="Solo Battle"
                            icon={<Brain className="h-12 w-12 text-red-500" />}
                            desc="Play against Estel AI. Jumps are mandatory, no mercy. 30 levels of progression."
                            onClick={() => {
                                audioManager.playSFX('click');
                                setViewState('level-selection');
                            }}
                        />
                        <ModeCard 
                            title="Duo Duel"
                            icon={<Users className="h-12 w-12 text-blue-500" />}
                            desc="Challenge a real mind via room code. Synchronous live play with professional rules."
                            onClick={() => router.push('/gaming/checkers/multiplayer')}
                        />
                    </div>
                ) : (
                    <div className="container max-w-5xl mx-auto space-y-8 animate-in zoom-in-95">
                        <Button variant="ghost" onClick={() => setViewState('mode-selection')} className="rounded-full text-white hover:bg-white/10">
                            <ArrowLeft className="mr-2 h-4 w-4" /> Back to Modes
                        </Button>
                        
                        <div className="text-center">
                            <h2 className="text-5xl font-black uppercase italic tracking-tighter text-white">Campaign Levels</h2>
                            <p className="text-white/40 font-bold text-xs uppercase mt-2 tracking-widest">
                                Mastery: {completedLevelIds.size} / 30 Levels
                            </p>
                        </div>

                        <div className="hidden md:grid grid-cols-5 gap-6 pt-8">
                            {LEVEL_CONFIGS['checkers'].map((lvl) => (
                                <LevelCard 
                                    key={lvl.id} 
                                    lvl={lvl} 
                                    isLocked={lvl.id > lastUnlockedLevel}
                                    isCurrent={lvl.id === lastUnlockedLevel}
                                    isCompleted={completedLevelIds.has(lvl.id)}
                                    onPlay={() => {
                                        audioManager.playSFX('click');
                                        router.push(`/gaming/checkers/solo?level=${lvl.id}`);
                                    }}
                                />
                            ))}
                        </div>

                        <div className="md:hidden">
                            <ScrollArea className="w-full pb-4">
                                <div className="flex gap-4 px-4">
                                    {LEVEL_CONFIGS['checkers'].map((lvl) => (
                                        <LevelCard 
                                            key={lvl.id} 
                                            lvl={lvl} 
                                            isLocked={lvl.id > lastUnlockedLevel}
                                            isCurrent={lvl.id === lastUnlockedLevel}
                                            isCompleted={completedLevelIds.has(lvl.id)}
                                            onPlay={() => {
                                                audioManager.playSFX('click');
                                                router.push(`/gaming/checkers/solo?level=${lvl.id}`);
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

function LevelCard({ lvl, isLocked, isCurrent, isCompleted, onPlay }: any) {
    return (
        <Card className={cn(
            "relative w-40 h-48 md:w-full md:h-auto flex flex-col items-center justify-center p-6 rounded-[2rem] transition-all border-4",
            isLocked ? "bg-black/20 grayscale opacity-40 border-transparent pointer-events-none" : 
            isCurrent ? "bg-white/10 border-orange-500/80 shadow-2xl scale-105" :
            isCompleted ? "bg-green-500/10 border-green-500/20" : "bg-white/10 border-red-500/20 shadow-xl"
        )}>
            {isCompleted && <CheckCircle2 className="absolute top-4 right-4 h-5 w-5 text-green-500" />}
            {isLocked && <Lock className="h-8 w-8 text-white/20 mb-2" />}
            
            <span className="text-3xl font-black italic tracking-tighter mb-1 text-white">{lvl.id}</span>
            <p className="text-[10px] font-black uppercase tracking-widest text-white/40 mb-4">{lvl.tier}</p>
            
            <Button 
                size="sm" 
                disabled={isLocked}
                onClick={onPlay}
                className={cn(
                    "w-full rounded-xl font-black uppercase tracking-tighter text-[10px]",
                    isCurrent ? "bg-orange-500 text-white shadow-lg animate-pulse" :
                    !isLocked && !isCompleted ? "bg-red-600 text-white shadow-lg" : "bg-white/5 text-white/40"
                )}
            >
                {isLocked ? "Locked" : (isCurrent ? "Continue" : (isCompleted ? "Replay" : "Start"))}
            </Button>
        </Card>
    );
}

function ModeCard({ title, icon, desc, onClick }: any) {
    return (
        <Card className="hover:shadow-2xl transition-all cursor-pointer group rounded-[2.5rem] border-2 border-white/20 bg-white/10 backdrop-blur-md text-left text-white overflow-hidden" onClick={onClick}>
            <CardHeader className="p-8 pb-4 flex flex-row items-center gap-6">
                <div className="h-20 w-20 rounded-3xl bg-white/10 flex items-center justify-center group-hover:scale-110 transition-transform">
                    {icon}
                </div>
                <CardTitle className="text-3xl font-black uppercase italic tracking-tighter">{title}</CardTitle>
            </CardHeader>
            <CardContent className="p-8 pt-0">
                <p className="text-sm text-white/80 leading-relaxed font-medium">{desc}</p>
                <div className="mt-6 flex items-center text-red-500 font-black uppercase tracking-widest text-xs">
                    Start Match <ArrowRight className="ml-2 h-4 w-4" />
                </div>
            </CardContent>
        </Card>
    );
}

function InstructionsModal() {
    return (
        <Dialog>
            <DialogTrigger asChild>
                <Button variant="ghost" size="icon" className="rounded-full bg-white/10 h-10 w-10 text-white"><HelpCircle className="h-5 w-5" /></Button>
            </DialogTrigger>
            <DialogContent className="rounded-[2.5rem] max-w-lg border-none shadow-2xl p-0 overflow-hidden bg-background">
                <div className="bg-red-600 p-6 text-white text-center">
                    <Grid3X3 className="h-10 w-10 mx-auto mb-2" />
                    <h2 className="text-3xl font-black italic uppercase tracking-tighter">How to Play</h2>
                </div>
                <div className="p-8 space-y-8">
                    <p className="text-sm text-muted-foreground leading-relaxed font-medium">
                        Capture opponent pieces by jumping over them diagonally. Reach the opposite end to become a King.
                    </p>
                    
                    <div className="grid grid-cols-1 gap-6">
                        <VisualInstruction icon="🏃" title="Normal Move" desc="Diagonal forward, one square at a time." />
                        <VisualInstruction icon="⚔️" title="Mandatory Jump" desc="If you can capture a piece, you MUST jump!" />
                        <VisualInstruction icon="👑" title="King Promotion" desc="Kings can move and jump backwards." />
                    </div>

                    <div className="bg-green-50 p-4 rounded-2xl border border-green-100 flex items-start gap-3">
                        <CheckCircle2 className="h-5 w-5 text-green-500 shrink-0 mt-0.5" />
                        <p className="text-xs font-bold text-green-900 italic">Victory: Capture all opponent pieces or block them so they have no legal moves left.</p>
                    </div>

                    <div className="bg-blue-50 p-4 rounded-2xl border border-blue-100 flex items-start gap-3">
                        <Users className="h-5 w-5 text-blue-500 shrink-0 mt-0.5" />
                        <p className="text-xs font-bold text-blue-900 italic">Multiplayer: Create a room and share the 6-digit code. Moves sync instantly via Firestore.</p>
                    </div>
                </div>
                <DialogFooter className="p-6 pt-0">
                    <Button className="w-full rounded-xl uppercase font-black tracking-tighter bg-red-600 text-white" onClick={() => {}}>Got It</Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}

function VisualInstruction({ icon, title, desc }: any) {
    return (
        <div className="flex items-center gap-4 group">
            <div className="h-12 w-12 rounded-xl bg-muted flex items-center justify-center text-xl group-hover:scale-110 transition-transform">{icon}</div>
            <div>
                <p className="text-sm font-black uppercase tracking-tight italic">{title}</p>
                <p className="text-[11px] text-muted-foreground">{desc}</p>
            </div>
        </div>
    );
}
