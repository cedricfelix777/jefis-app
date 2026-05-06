
'use client';

import { useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { useFirebase, useCollection, useMemoFirebase } from '@/firebase';
import { ref, set } from 'firebase/database';
import { collection } from 'firebase/firestore';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Scissors, Users, ArrowLeft, Brain, Lock, CheckCircle2, Zap, Settings2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { LEVEL_CONFIGS } from '@/lib/level-config';
import { cn } from '@/lib/utils';
import { audioManager } from '@/lib/audio-manager';

type ViewState = 'mode-selection' | 'level-selection';

export default function RPSLobbyPage() {
    const router = useRouter();
    const { user, firestore, database } = useFirebase();
    const { toast } = useToast();

    const [view, setViewState] = useState<ViewState>('mode-selection');
    const [joinCode, setJoinCode] = useState('');
    const [isCreating, setIsCreating] = useState(false);

    const progressRef = useMemoFirebase(() => {
        if (!user || !firestore) return null;
        return collection(firestore, 'users', user.uid, 'gameProgress', 'rps', 'soleLevels');
    }, [user, firestore]);

    const { data: progressData } = useCollection(progressRef);
    const completedLevelIds = useMemo(() => new Set(progressData?.map(p => parseInt(p.id)) || []), [progressData]);
    const lastUnlockedLevel = useMemo(() => {
        let max = 1;
        completedLevelIds.forEach(id => { if (id + 1 > max) max = id + 1; });
        return Math.min(max, 10);
    }, [completedLevelIds]);

    const handleCreateRoom = async () => {
        if (!user || !database) return router.push('/login');
        setIsCreating(true);
        const code = Math.floor(100000 + Math.random() * 900000).toString();
        try {
            await set(ref(database, `games/rps/${code}`), {
                code, createdAt: Date.now(), status: 'waiting',
                players: { [user.uid]: { id: user.uid, name: user.displayName || 'P1', choice: null } }
            });
            router.push(`/gaming/rps/${code}`);
        } catch (e) { toast({ variant: 'destructive', title: 'Failed to create room' }); } finally { setIsCreating(false); }
    };

    return (
        <div className="min-h-screen flex flex-col p-4 pb-24 relative overflow-hidden bg-cover bg-fixed" style={{ 
            backgroundImage: 'linear-gradient(135deg, rgba(82, 82, 82, 0.95), rgba(163, 163, 163, 0.95), rgba(212, 212, 212, 0.95)), url("data:image/svg+xml,%3Csvg width=\'100\' height=\'100\' viewBox=\'0 0 100 100\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cpath d=\'M0 0h100v100H0z\' fill=\'white\' fill-opacity=\'0.05\'/%3E%3Cpath d=\'M0 0l100 100M100 0L0 100\' stroke=\'white\' stroke-width=\'1\' stroke-opacity=\'0.1\'/%3E%3C/svg%3E")'
        }}>
            <div className="container max-w-4xl mx-auto py-12 text-center space-y-12 z-10">
                <div className="flex items-center justify-between">
                    <Button variant="ghost" onClick={() => router.push('/gaming')} className="rounded-full text-white hover:bg-white/10">
                        <ArrowLeft className="mr-2 h-4 w-4" /> Hub
                    </Button>
                    <div className="flex gap-2">
                         <div className="bg-white/10 backdrop-blur-md px-4 py-1 rounded-full border border-white/20 text-white font-black text-[10px] uppercase tracking-widest">
                            Tactical Intuition
                        </div>
                        <Button variant="ghost" size="icon" className="rounded-full bg-white/10 h-10 w-10 text-white" onClick={() => router.push('/gaming')}>
                            <Settings2 className="h-5 w-5" />
                        </Button>
                    </div>
                </div>

                <div className="space-y-4">
                    <div className="bg-white/10 p-6 rounded-[2.5rem] inline-block mb-4 border border-white/20 shadow-2xl">
                        <Scissors className="h-16 w-16 text-white" />
                    </div>
                    <h1 className="text-6xl font-black italic uppercase tracking-tighter text-white drop-shadow-lg leading-none">RPS Duel</h1>
                    <p className="text-white/60 font-bold uppercase tracking-widest text-xs">Stone • Leaf • Blade</p>
                </div>

                {view === 'mode-selection' ? (
                    <div className="grid md:grid-cols-2 gap-8 animate-in fade-in">
                        <ModeCard 
                            title="AI Challenge"
                            icon={<Brain className="h-12 w-12 text-white" />}
                            desc="Test your pattern intuition against Estel AI. 10 levels of best-of-X rounds."
                            onClick={() => {
                                audioManager.playSFX('click');
                                setViewState('level-selection');
                            }}
                        />
                        <ModeCard 
                            title="Live Duel"
                            icon={<Users className="h-12 w-12 text-white" />}
                            desc="Create a room and invite a friend for instant synchronous combat."
                            onClick={handleCreateRoom}
                        />
                    </div>
                ) : (
                    <div className="container max-w-5xl mx-auto space-y-8 animate-in zoom-in-95">
                        <Button variant="ghost" onClick={() => setViewState('mode-selection')} className="rounded-full text-white hover:bg-white/10">
                            <ArrowLeft className="mr-2 h-4 w-4" /> Back to Modes
                        </Button>
                        
                        <div className="text-center">
                            <h2 className="text-5xl font-black uppercase italic tracking-tighter text-white">Campaign Map</h2>
                            <p className="text-white/40 font-bold text-xs uppercase mt-2 tracking-widest">
                                Cleared: {completedLevelIds.size} / 10 Tiers
                            </p>
                        </div>

                        <div className="grid grid-cols-2 sm:grid-cols-5 gap-6 pt-8">
                            {LEVEL_CONFIGS['rps'].map((lvl) => (
                                <LevelCard 
                                    key={lvl.id} 
                                    lvl={lvl} 
                                    isLocked={lvl.id > lastUnlockedLevel}
                                    isCurrent={lvl.id === lastUnlockedLevel}
                                    isCompleted={completedLevelIds.has(lvl.id)}
                                    onPlay={() => {
                                        audioManager.playSFX('click');
                                        router.push(`/gaming/rps/solo?level=${lvl.id}`);
                                    }}
                                />
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}

function ModeCard({ title, icon, desc, onClick }: any) {
    return (
        <Card className="hover:shadow-2xl transition-all cursor-pointer group rounded-[2.5rem] border-2 border-white/20 bg-white/10 backdrop-blur-md text-left text-white overflow-hidden" onClick={onClick}>
            <CardHeader className="p-8 pb-4 flex flex-row items-center gap-6">
                <div className="h-20 w-20 rounded-3xl bg-white/10 flex items-center justify-center transition-transform group-hover:scale-110">
                    {icon}
                </div>
                <CardTitle className="text-3xl font-black uppercase italic tracking-tighter">{title}</CardTitle>
            </CardHeader>
            <CardContent className="p-8 pt-0">
                <p className="text-sm text-white/80 leading-relaxed font-medium">{desc}</p>
                <div className="mt-6 flex items-center text-white font-black uppercase tracking-widest text-xs">
                    Enter Arena <Zap className="ml-2 h-4 w-4 fill-current" />
                </div>
            </CardContent>
        </Card>
    );
}

function LevelCard({ lvl, isLocked, isCurrent, isCompleted, onPlay }: any) {
    return (
        <Card className={cn(
            "relative w-full h-auto flex flex-col items-center justify-center p-6 rounded-[2rem] transition-all border-4",
            isLocked ? "bg-black/20 grayscale opacity-40 border-transparent pointer-events-none" : 
            isCurrent ? "bg-white/10 border-orange-500 shadow-xl scale-105" :
            isCompleted ? "bg-white/20 border-green-500/40" : "bg-white/10 border-white/20 shadow-xl"
        )}>
            {isCompleted && <CheckCircle2 className="absolute top-4 right-4 h-5 w-5 text-green-400" />}
            {isLocked && <Lock className="h-8 w-8 text-white/20 mb-2" />}
            
            <span className="text-3xl font-black italic tracking-tighter mb-1 text-white">{lvl.id}</span>
            <p className="text-[10px] font-black uppercase tracking-widest text-white/40 mb-4">{lvl.label}</p>
            
            <Button 
                size="sm" 
                disabled={isLocked}
                onClick={onPlay}
                className={cn(
                    "w-full rounded-xl font-black uppercase tracking-tighter text-[10px]",
                    isCurrent ? "bg-orange-500 text-white shadow-lg animate-pulse" :
                    !isLocked && !isCompleted ? "bg-white text-slate-900 shadow-lg" : "bg-white/5 text-white/40"
                )}
            >
                {isLocked ? "Locked" : (isCurrent ? "Continue" : (isCompleted ? "Replay" : "Start"))}
            </Button>
        </Card>
    );
}
